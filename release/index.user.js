// ==UserScript==
// @name         Experimental Flight Interface
// @namespace    https://github.com/Ferhatduran55/geofs-experimental-fi
// @version      0.8.1
// @description  Improve your plane with the interface that offers experimental features.
// @author       Ferhatduran55
// @match        https://www.geo-fs.com/geofs.php?v=3.9
// @match        https://beta.geo-fs.com/geofs.php?v=4
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_info
// @grant        unsafeWindow
// @license      MIT
// @homepage     https://greasyfork.org/scripts/488227
// @supportURL   https://greasyfork.org/scripts/488227/feedback
// @downloadURL  https://update.greasyfork.org/scripts/488227.user.js
// @updateURL    https://update.greasyfork.org/scripts/488227.meta.js
// @run-at       document-end
// ==/UserScript==

(function() {
  "use strict";
  (function injectCodeCustomRunTimeFunction(cssCode, options) {
    try {
      if (typeof document != "undefined") {
        var elementStyle = document.createElement("style");
        for (const attribute in options.attributes) {
          elementStyle.setAttribute(
            attribute,
            options.attributes[attribute]
          );
        }
        elementStyle.appendChild(document.createTextNode(cssCode));
        document.head.appendChild(elementStyle);
      }
    } catch (e) {
      console.error("vite-plugin-css-injected-by-js", e);
    }
  })('*, ::before, ::after {\n  --tw-border-spacing-x: 0;\n  --tw-border-spacing-y: 0;\n  --tw-translate-x: 0;\n  --tw-translate-y: 0;\n  --tw-rotate: 0;\n  --tw-skew-x: 0;\n  --tw-skew-y: 0;\n  --tw-scale-x: 1;\n  --tw-scale-y: 1;\n  --tw-pan-x:  ;\n  --tw-pan-y:  ;\n  --tw-pinch-zoom:  ;\n  --tw-scroll-snap-strictness: proximity;\n  --tw-gradient-from-position:  ;\n  --tw-gradient-via-position:  ;\n  --tw-gradient-to-position:  ;\n  --tw-ordinal:  ;\n  --tw-slashed-zero:  ;\n  --tw-numeric-figure:  ;\n  --tw-numeric-spacing:  ;\n  --tw-numeric-fraction:  ;\n  --tw-ring-inset:  ;\n  --tw-ring-offset-width: 0px;\n  --tw-ring-offset-color: #fff;\n  --tw-ring-color: rgb(59 130 246 / 0.5);\n  --tw-ring-offset-shadow: 0 0 #0000;\n  --tw-ring-shadow: 0 0 #0000;\n  --tw-shadow: 0 0 #0000;\n  --tw-shadow-colored: 0 0 #0000;\n  --tw-blur:  ;\n  --tw-brightness:  ;\n  --tw-contrast:  ;\n  --tw-grayscale:  ;\n  --tw-hue-rotate:  ;\n  --tw-invert:  ;\n  --tw-saturate:  ;\n  --tw-sepia:  ;\n  --tw-drop-shadow:  ;\n  --tw-backdrop-blur:  ;\n  --tw-backdrop-brightness:  ;\n  --tw-backdrop-contrast:  ;\n  --tw-backdrop-grayscale:  ;\n  --tw-backdrop-hue-rotate:  ;\n  --tw-backdrop-invert:  ;\n  --tw-backdrop-opacity:  ;\n  --tw-backdrop-saturate:  ;\n  --tw-backdrop-sepia:  ;\n  --tw-contain-size:  ;\n  --tw-contain-layout:  ;\n  --tw-contain-paint:  ;\n  --tw-contain-style:  ;\n}\n\n::backdrop {\n  --tw-border-spacing-x: 0;\n  --tw-border-spacing-y: 0;\n  --tw-translate-x: 0;\n  --tw-translate-y: 0;\n  --tw-rotate: 0;\n  --tw-skew-x: 0;\n  --tw-skew-y: 0;\n  --tw-scale-x: 1;\n  --tw-scale-y: 1;\n  --tw-pan-x:  ;\n  --tw-pan-y:  ;\n  --tw-pinch-zoom:  ;\n  --tw-scroll-snap-strictness: proximity;\n  --tw-gradient-from-position:  ;\n  --tw-gradient-via-position:  ;\n  --tw-gradient-to-position:  ;\n  --tw-ordinal:  ;\n  --tw-slashed-zero:  ;\n  --tw-numeric-figure:  ;\n  --tw-numeric-spacing:  ;\n  --tw-numeric-fraction:  ;\n  --tw-ring-inset:  ;\n  --tw-ring-offset-width: 0px;\n  --tw-ring-offset-color: #fff;\n  --tw-ring-color: rgb(59 130 246 / 0.5);\n  --tw-ring-offset-shadow: 0 0 #0000;\n  --tw-ring-shadow: 0 0 #0000;\n  --tw-shadow: 0 0 #0000;\n  --tw-shadow-colored: 0 0 #0000;\n  --tw-blur:  ;\n  --tw-brightness:  ;\n  --tw-contrast:  ;\n  --tw-grayscale:  ;\n  --tw-hue-rotate:  ;\n  --tw-invert:  ;\n  --tw-saturate:  ;\n  --tw-sepia:  ;\n  --tw-drop-shadow:  ;\n  --tw-backdrop-blur:  ;\n  --tw-backdrop-brightness:  ;\n  --tw-backdrop-contrast:  ;\n  --tw-backdrop-grayscale:  ;\n  --tw-backdrop-hue-rotate:  ;\n  --tw-backdrop-invert:  ;\n  --tw-backdrop-opacity:  ;\n  --tw-backdrop-saturate:  ;\n  --tw-backdrop-sepia:  ;\n  --tw-contain-size:  ;\n  --tw-contain-layout:  ;\n  --tw-contain-paint:  ;\n  --tw-contain-style:  ;\n}/*\n! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com\n*//*\n1. Prevent padding and border from affecting element width. (https://github.com/mozdevs/cssremedy/issues/4)\n2. Allow adding a border to an element by just adding a border-width. (https://github.com/tailwindcss/tailwindcss/pull/116)\n*/\n\n*,\n::before,\n::after {\n  box-sizing: border-box; /* 1 */\n  border-width: 0; /* 2 */\n  border-style: solid; /* 2 */\n  border-color: #e5e7eb; /* 2 */\n}\n\n::before,\n::after {\n  --tw-content: \'\';\n}\n\n/*\n1. Use a consistent sensible line-height in all browsers.\n2. Prevent adjustments of font size after orientation changes in iOS.\n3. Use a more readable tab size.\n4. Use the user\'s configured `sans` font-family by default.\n5. Use the user\'s configured `sans` font-feature-settings by default.\n6. Use the user\'s configured `sans` font-variation-settings by default.\n7. Disable tap highlights on iOS\n*/\n\nhtml,\n:host {\n  line-height: 1.5; /* 1 */\n  -webkit-text-size-adjust: 100%; /* 2 */\n  -moz-tab-size: 4; /* 3 */\n  -o-tab-size: 4;\n     tab-size: 4; /* 3 */\n  font-family: Roboto, sans-serif; /* 4 */\n  font-feature-settings: normal; /* 5 */\n  font-variation-settings: normal; /* 6 */\n  -webkit-tap-highlight-color: transparent; /* 7 */\n}\n\n/*\n1. Remove the margin in all browsers.\n2. Inherit line-height from `html` so users can set them as a class directly on the `html` element.\n*/\n\nbody {\n  margin: 0; /* 1 */\n  line-height: inherit; /* 2 */\n}\n\n/*\n1. Add the correct height in Firefox.\n2. Correct the inheritance of border color in Firefox. (https://bugzilla.mozilla.org/show_bug.cgi?id=190655)\n3. Ensure horizontal rules are visible by default.\n*/\n\nhr {\n  height: 0; /* 1 */\n  color: inherit; /* 2 */\n  border-top-width: 1px; /* 3 */\n}\n\n/*\nAdd the correct text decoration in Chrome, Edge, and Safari.\n*/\n\nabbr:where([title]) {\n  -webkit-text-decoration: underline dotted;\n          text-decoration: underline dotted;\n}\n\n/*\nRemove the default font size and weight for headings.\n*/\n\nh1,\nh2,\nh3,\nh4,\nh5,\nh6 {\n  font-size: inherit;\n  font-weight: inherit;\n}\n\n/*\nReset links to optimize for opt-in styling instead of opt-out.\n*/\n\na {\n  color: inherit;\n  text-decoration: inherit;\n}\n\n/*\nAdd the correct font weight in Edge and Safari.\n*/\n\nb,\nstrong {\n  font-weight: bolder;\n}\n\n/*\n1. Use the user\'s configured `mono` font-family by default.\n2. Use the user\'s configured `mono` font-feature-settings by default.\n3. Use the user\'s configured `mono` font-variation-settings by default.\n4. Correct the odd `em` font sizing in all browsers.\n*/\n\ncode,\nkbd,\nsamp,\npre {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; /* 1 */\n  font-feature-settings: normal; /* 2 */\n  font-variation-settings: normal; /* 3 */\n  font-size: 1em; /* 4 */\n}\n\n/*\nAdd the correct font size in all browsers.\n*/\n\nsmall {\n  font-size: 80%;\n}\n\n/*\nPrevent `sub` and `sup` elements from affecting the line height in all browsers.\n*/\n\nsub,\nsup {\n  font-size: 75%;\n  line-height: 0;\n  position: relative;\n  vertical-align: baseline;\n}\n\nsub {\n  bottom: -0.25em;\n}\n\nsup {\n  top: -0.5em;\n}\n\n/*\n1. Remove text indentation from table contents in Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=999088, https://bugs.webkit.org/show_bug.cgi?id=201297)\n2. Correct table border color inheritance in all Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=935729, https://bugs.webkit.org/show_bug.cgi?id=195016)\n3. Remove gaps between table borders by default.\n*/\n\ntable {\n  text-indent: 0; /* 1 */\n  border-color: inherit; /* 2 */\n  border-collapse: collapse; /* 3 */\n}\n\n/*\n1. Change the font styles in all browsers.\n2. Remove the margin in Firefox and Safari.\n3. Remove default padding in all browsers.\n*/\n\nbutton,\ninput,\noptgroup,\nselect,\ntextarea {\n  font-family: inherit; /* 1 */\n  font-feature-settings: inherit; /* 1 */\n  font-variation-settings: inherit; /* 1 */\n  font-size: 100%; /* 1 */\n  font-weight: inherit; /* 1 */\n  line-height: inherit; /* 1 */\n  letter-spacing: inherit; /* 1 */\n  color: inherit; /* 1 */\n  margin: 0; /* 2 */\n  padding: 0; /* 3 */\n}\n\n/*\nRemove the inheritance of text transform in Edge and Firefox.\n*/\n\nbutton,\nselect {\n  text-transform: none;\n}\n\n/*\n1. Correct the inability to style clickable types in iOS and Safari.\n2. Remove default button styles.\n*/\n\nbutton,\ninput:where([type=\'button\']),\ninput:where([type=\'reset\']),\ninput:where([type=\'submit\']) {\n  -webkit-appearance: button; /* 1 */\n  background-color: transparent; /* 2 */\n  background-image: none; /* 2 */\n}\n\n/*\nUse the modern Firefox focus style for all focusable elements.\n*/\n\n:-moz-focusring {\n  outline: auto;\n}\n\n/*\nRemove the additional `:invalid` styles in Firefox. (https://github.com/mozilla/gecko-dev/blob/2f9eacd9d3d995c937b4251a5557d95d494c9be1/layout/style/res/forms.css#L728-L737)\n*/\n\n:-moz-ui-invalid {\n  box-shadow: none;\n}\n\n/*\nAdd the correct vertical alignment in Chrome and Firefox.\n*/\n\nprogress {\n  vertical-align: baseline;\n}\n\n/*\nCorrect the cursor style of increment and decrement buttons in Safari.\n*/\n\n::-webkit-inner-spin-button,\n::-webkit-outer-spin-button {\n  height: auto;\n}\n\n/*\n1. Correct the odd appearance in Chrome and Safari.\n2. Correct the outline style in Safari.\n*/\n\n[type=\'search\'] {\n  -webkit-appearance: textfield; /* 1 */\n  outline-offset: -2px; /* 2 */\n}\n\n/*\nRemove the inner padding in Chrome and Safari on macOS.\n*/\n\n::-webkit-search-decoration {\n  -webkit-appearance: none;\n}\n\n/*\n1. Correct the inability to style clickable types in iOS and Safari.\n2. Change font properties to `inherit` in Safari.\n*/\n\n::-webkit-file-upload-button {\n  -webkit-appearance: button; /* 1 */\n  font: inherit; /* 2 */\n}\n\n/*\nAdd the correct display in Chrome and Safari.\n*/\n\nsummary {\n  display: list-item;\n}\n\n/*\nRemoves the default spacing and border for appropriate elements.\n*/\n\nblockquote,\ndl,\ndd,\nh1,\nh2,\nh3,\nh4,\nh5,\nh6,\nhr,\nfigure,\np,\npre {\n  margin: 0;\n}\n\nfieldset {\n  margin: 0;\n  padding: 0;\n}\n\nlegend {\n  padding: 0;\n}\n\nol,\nul,\nmenu {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n\n/*\nReset default styling for dialogs.\n*/\ndialog {\n  padding: 0;\n}\n\n/*\nPrevent resizing textareas horizontally by default.\n*/\n\ntextarea {\n  resize: vertical;\n}\n\n/*\n1. Reset the default placeholder opacity in Firefox. (https://github.com/tailwindlabs/tailwindcss/issues/3300)\n2. Set the default placeholder color to the user\'s configured gray 400 color.\n*/\n\ninput::-moz-placeholder, textarea::-moz-placeholder {\n  opacity: 1; /* 1 */\n  color: #9ca3af; /* 2 */\n}\n\ninput::placeholder,\ntextarea::placeholder {\n  opacity: 1; /* 1 */\n  color: #9ca3af; /* 2 */\n}\n\n/*\nSet the default cursor for buttons.\n*/\n\nbutton,\n[role="button"] {\n  cursor: pointer;\n}\n\n/*\nMake sure disabled buttons don\'t get the pointer cursor.\n*/\n:disabled {\n  cursor: default;\n}\n\n/*\n1. Make replaced elements `display: block` by default. (https://github.com/mozdevs/cssremedy/issues/14)\n2. Add `vertical-align: middle` to align replaced elements more sensibly by default. (https://github.com/jensimmons/cssremedy/issues/14#issuecomment-634934210)\n   This can trigger a poorly considered lint error in some tools but is included by design.\n*/\n\nimg,\nsvg,\nvideo,\ncanvas,\naudio,\niframe,\nembed,\nobject {\n  display: block; /* 1 */\n  vertical-align: middle; /* 2 */\n}\n\n/*\nConstrain images and videos to the parent width and preserve their intrinsic aspect ratio. (https://github.com/mozdevs/cssremedy/issues/14)\n*/\n\nimg,\nvideo {\n  max-width: 100%;\n  height: auto;\n}\n\n/* Make elements with the HTML hidden attribute stay hidden by default */\n[hidden]:where(:not([hidden="until-found"])) {\n  display: none;\n}\n.container {\n  width: 100%;\n}\n@media (min-width: 640px) {\n\n  .container {\n    max-width: 640px;\n  }\n}\n@media (min-width: 768px) {\n\n  .container {\n    max-width: 768px;\n  }\n}\n@media (min-width: 1024px) {\n\n  .container {\n    max-width: 1024px;\n  }\n}\n@media (min-width: 1280px) {\n\n  .container {\n    max-width: 1280px;\n  }\n}\n@media (min-width: 1536px) {\n\n  .container {\n    max-width: 1536px;\n  }\n}\n.pointer-events-none {\n  pointer-events: none;\n}\n.pointer-events-auto {\n  pointer-events: auto;\n}\n.visible {\n  visibility: visible;\n}\n.invisible {\n  visibility: hidden;\n}\n.static {\n  position: static;\n}\n.fixed {\n  position: fixed;\n}\n.absolute {\n  position: absolute;\n}\n.relative {\n  position: relative;\n}\n.inset-0 {\n  inset: 0px;\n}\n.-top-1\\.5 {\n  top: -0.375rem;\n}\n.left-0 {\n  left: 0px;\n}\n.left-1\\/2 {\n  left: 50%;\n}\n.left-2 {\n  left: 0.5rem;\n}\n.left-2\\.5 {\n  left: 0.625rem;\n}\n.right-0 {\n  right: 0px;\n}\n.top-1\\.5 {\n  top: 0.375rem;\n}\n.top-2 {\n  top: 0.5rem;\n}\n.z-\\[100000\\] {\n  z-index: 100000;\n}\n.z-\\[100010\\] {\n  z-index: 100010;\n}\n.z-\\[999999\\] {\n  z-index: 999999;\n}\n.my-1 {\n  margin-top: 0.25rem;\n  margin-bottom: 0.25rem;\n}\n.mb-1 {\n  margin-bottom: 0.25rem;\n}\n.mb-1\\.5 {\n  margin-bottom: 0.375rem;\n}\n.mb-2 {\n  margin-bottom: 0.5rem;\n}\n.mb-3 {\n  margin-bottom: 0.75rem;\n}\n.mb-4 {\n  margin-bottom: 1rem;\n}\n.ml-1 {\n  margin-left: 0.25rem;\n}\n.mr-2 {\n  margin-right: 0.5rem;\n}\n.mt-0\\.5 {\n  margin-top: 0.125rem;\n}\n.mt-1 {\n  margin-top: 0.25rem;\n}\n.mt-1\\.5 {\n  margin-top: 0.375rem;\n}\n.mt-2 {\n  margin-top: 0.5rem;\n}\n.mt-3 {\n  margin-top: 0.75rem;\n}\n.mt-4 {\n  margin-top: 1rem;\n}\n.mt-auto {\n  margin-top: auto;\n}\n.block {\n  display: block;\n}\n.inline-block {\n  display: inline-block;\n}\n.inline {\n  display: inline;\n}\n.flex {\n  display: flex;\n}\n.inline-flex {\n  display: inline-flex;\n}\n.grid {\n  display: grid;\n}\n.hidden {\n  display: none;\n}\n.size-3\\.5 {\n  width: 0.875rem;\n  height: 0.875rem;\n}\n.h-0\\.5 {\n  height: 0.125rem;\n}\n.h-10 {\n  height: 2.5rem;\n}\n.h-2 {\n  height: 0.5rem;\n}\n.h-2\\.5 {\n  height: 0.625rem;\n}\n.h-28 {\n  height: 7rem;\n}\n.h-4 {\n  height: 1rem;\n}\n.h-48 {\n  height: 12rem;\n}\n.h-5 {\n  height: 1.25rem;\n}\n.h-6 {\n  height: 1.5rem;\n}\n.h-64 {\n  height: 16rem;\n}\n.h-7 {\n  height: 1.75rem;\n}\n.h-8 {\n  height: 2rem;\n}\n.h-9 {\n  height: 2.25rem;\n}\n.h-\\[88vh\\] {\n  height: 88vh;\n}\n.h-\\[90vh\\] {\n  height: 90vh;\n}\n.h-full {\n  height: 100%;\n}\n.max-h-\\[85vh\\] {\n  max-height: 85vh;\n}\n.max-h-\\[88vh\\] {\n  max-height: 88vh;\n}\n.min-h-\\[420px\\] {\n  min-height: 420px;\n}\n.w-10 {\n  width: 2.5rem;\n}\n.w-12 {\n  width: 3rem;\n}\n.w-14 {\n  width: 3.5rem;\n}\n.w-2 {\n  width: 0.5rem;\n}\n.w-2\\.5 {\n  width: 0.625rem;\n}\n.w-28 {\n  width: 7rem;\n}\n.w-4 {\n  width: 1rem;\n}\n.w-44 {\n  width: 11rem;\n}\n.w-48 {\n  width: 12rem;\n}\n.w-5 {\n  width: 1.25rem;\n}\n.w-56 {\n  width: 14rem;\n}\n.w-6 {\n  width: 1.5rem;\n}\n.w-64 {\n  width: 16rem;\n}\n.w-7 {\n  width: 1.75rem;\n}\n.w-8 {\n  width: 2rem;\n}\n.w-9 {\n  width: 2.25rem;\n}\n.w-\\[90vw\\] {\n  width: 90vw;\n}\n.w-\\[94vw\\] {\n  width: 94vw;\n}\n.w-\\[95vw\\] {\n  width: 95vw;\n}\n.w-full {\n  width: 100%;\n}\n.min-w-0 {\n  min-width: 0px;\n}\n.max-w-2xl {\n  max-width: 42rem;\n}\n.max-w-4xl {\n  max-width: 56rem;\n}\n.max-w-5xl {\n  max-width: 64rem;\n}\n.max-w-6xl {\n  max-width: 72rem;\n}\n.max-w-\\[140px\\] {\n  max-width: 140px;\n}\n.max-w-\\[180px\\] {\n  max-width: 180px;\n}\n.max-w-lg {\n  max-width: 32rem;\n}\n.max-w-md {\n  max-width: 28rem;\n}\n.max-w-xl {\n  max-width: 36rem;\n}\n.flex-1 {\n  flex: 1 1 0%;\n}\n.flex-shrink-0 {\n  flex-shrink: 0;\n}\n.shrink-0 {\n  flex-shrink: 0;\n}\n.-translate-x-1\\/2 {\n  --tw-translate-x: -50%;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n.translate-y-0 {\n  --tw-translate-y: 0px;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n.translate-y-4 {\n  --tw-translate-y: 1rem;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n.scale-100 {\n  --tw-scale-x: 1;\n  --tw-scale-y: 1;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n.scale-95 {\n  --tw-scale-x: .95;\n  --tw-scale-y: .95;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n.transform {\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n@keyframes bounce {\n\n  0%, 100% {\n    transform: translateY(-25%);\n    animation-timing-function: cubic-bezier(0.8,0,1,1);\n  }\n\n  50% {\n    transform: none;\n    animation-timing-function: cubic-bezier(0,0,0.2,1);\n  }\n}\n.animate-bounce {\n  animation: bounce 1s infinite;\n}\n@keyframes ping {\n\n  75%, 100% {\n    transform: scale(2);\n    opacity: 0;\n  }\n}\n.animate-ping {\n  animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;\n}\n@keyframes pulse {\n\n  50% {\n    opacity: .5;\n  }\n}\n.animate-pulse {\n  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;\n}\n@keyframes spin {\n\n  to {\n    transform: rotate(360deg);\n  }\n}\n.animate-spin {\n  animation: spin 1s linear infinite;\n}\n.cursor-not-allowed {\n  cursor: not-allowed;\n}\n.cursor-pointer {\n  cursor: pointer;\n}\n.select-none {\n  -webkit-user-select: none;\n     -moz-user-select: none;\n          user-select: none;\n}\n.select-text {\n  -webkit-user-select: text;\n     -moz-user-select: text;\n          user-select: text;\n}\n.resize {\n  resize: both;\n}\n.list-disc {\n  list-style-type: disc;\n}\n.list-none {\n  list-style-type: none;\n}\n.appearance-none {\n  -webkit-appearance: none;\n     -moz-appearance: none;\n          appearance: none;\n}\n.grid-cols-1 {\n  grid-template-columns: repeat(1, minmax(0, 1fr));\n}\n.grid-cols-2 {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n.grid-cols-3 {\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}\n.grid-cols-4 {\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n}\n.flex-col {\n  flex-direction: column;\n}\n.flex-wrap {\n  flex-wrap: wrap;\n}\n.items-start {\n  align-items: flex-start;\n}\n.items-end {\n  align-items: flex-end;\n}\n.items-center {\n  align-items: center;\n}\n.justify-end {\n  justify-content: flex-end;\n}\n.justify-center {\n  justify-content: center;\n}\n.justify-between {\n  justify-content: space-between;\n}\n.gap-1 {\n  gap: 0.25rem;\n}\n.gap-1\\.5 {\n  gap: 0.375rem;\n}\n.gap-2 {\n  gap: 0.5rem;\n}\n.gap-2\\.5 {\n  gap: 0.625rem;\n}\n.gap-3 {\n  gap: 0.75rem;\n}\n.gap-4 {\n  gap: 1rem;\n}\n.space-x-1 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-x-reverse: 0;\n  margin-right: calc(0.25rem * var(--tw-space-x-reverse));\n  margin-left: calc(0.25rem * calc(1 - var(--tw-space-x-reverse)));\n}\n.space-x-1\\.5 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-x-reverse: 0;\n  margin-right: calc(0.375rem * var(--tw-space-x-reverse));\n  margin-left: calc(0.375rem * calc(1 - var(--tw-space-x-reverse)));\n}\n.space-x-2 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-x-reverse: 0;\n  margin-right: calc(0.5rem * var(--tw-space-x-reverse));\n  margin-left: calc(0.5rem * calc(1 - var(--tw-space-x-reverse)));\n}\n.space-x-3 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-x-reverse: 0;\n  margin-right: calc(0.75rem * var(--tw-space-x-reverse));\n  margin-left: calc(0.75rem * calc(1 - var(--tw-space-x-reverse)));\n}\n.space-y-0\\.5 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.125rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.125rem * var(--tw-space-y-reverse));\n}\n.space-y-1 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.25rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.25rem * var(--tw-space-y-reverse));\n}\n.space-y-1\\.5 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.375rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.375rem * var(--tw-space-y-reverse));\n}\n.space-y-2 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.5rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.5rem * var(--tw-space-y-reverse));\n}\n.space-y-2\\.5 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.625rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.625rem * var(--tw-space-y-reverse));\n}\n.space-y-3 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.75rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.75rem * var(--tw-space-y-reverse));\n}\n.space-y-3\\.5 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(0.875rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(0.875rem * var(--tw-space-y-reverse));\n}\n.space-y-4 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(1rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(1rem * var(--tw-space-y-reverse));\n}\n.space-y-6 > :not([hidden]) ~ :not([hidden]) {\n  --tw-space-y-reverse: 0;\n  margin-top: calc(1.5rem * calc(1 - var(--tw-space-y-reverse)));\n  margin-bottom: calc(1.5rem * var(--tw-space-y-reverse));\n}\n.overflow-hidden {\n  overflow: hidden;\n}\n.overflow-x-auto {\n  overflow-x: auto;\n}\n.overflow-y-auto {\n  overflow-y: auto;\n}\n.truncate {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.whitespace-nowrap {\n  white-space: nowrap;\n}\n.whitespace-pre-wrap {\n  white-space: pre-wrap;\n}\n.break-words {\n  overflow-wrap: break-word;\n}\n.break-all {\n  word-break: break-all;\n}\n.rounded {\n  border-radius: 0.25rem;\n}\n.rounded-2xl {\n  border-radius: 1rem;\n}\n.rounded-full {\n  border-radius: 9999px;\n}\n.rounded-lg {\n  border-radius: 0.5rem;\n}\n.rounded-md {\n  border-radius: 0.375rem;\n}\n.rounded-xl {\n  border-radius: 0.75rem;\n}\n.border {\n  border-width: 1px;\n}\n.border-2 {\n  border-width: 2px;\n}\n.border-4 {\n  border-width: 4px;\n}\n.border-b {\n  border-bottom-width: 1px;\n}\n.border-r {\n  border-right-width: 1px;\n}\n.border-t {\n  border-top-width: 1px;\n}\n.border-none {\n  border-style: none;\n}\n.border-amber-300\\/50 {\n  border-color: rgb(252 211 77 / 0.5);\n}\n.border-amber-500\\/50 {\n  border-color: rgb(245 158 11 / 0.5);\n}\n.border-amber-700\\/60 {\n  border-color: rgb(180 83 9 / 0.6);\n}\n.border-amber-800 {\n  --tw-border-opacity: 1;\n  border-color: rgb(146 64 14 / var(--tw-border-opacity, 1));\n}\n.border-amber-800\\/50 {\n  border-color: rgb(146 64 14 / 0.5);\n}\n.border-amber-800\\/80 {\n  border-color: rgb(146 64 14 / 0.8);\n}\n.border-amber-900\\/60 {\n  border-color: rgb(120 53 15 / 0.6);\n}\n.border-blue-300\\/50 {\n  border-color: rgb(147 197 253 / 0.5);\n}\n.border-blue-500\\/50 {\n  border-color: rgb(59 130 246 / 0.5);\n}\n.border-blue-700\\/50 {\n  border-color: rgb(29 78 216 / 0.5);\n}\n.border-blue-800 {\n  --tw-border-opacity: 1;\n  border-color: rgb(30 64 175 / var(--tw-border-opacity, 1));\n}\n.border-blue-800\\/50 {\n  border-color: rgb(30 64 175 / 0.5);\n}\n.border-cyan-500\\/30 {\n  border-color: rgb(6 182 212 / 0.3);\n}\n.border-cyan-500\\/40 {\n  border-color: rgb(6 182 212 / 0.4);\n}\n.border-cyan-800\\/40 {\n  border-color: rgb(21 94 117 / 0.4);\n}\n.border-emerald-300\\/50 {\n  border-color: rgb(110 231 183 / 0.5);\n}\n.border-emerald-500\\/30 {\n  border-color: rgb(16 185 129 / 0.3);\n}\n.border-emerald-500\\/40 {\n  border-color: rgb(16 185 129 / 0.4);\n}\n.border-emerald-500\\/50 {\n  border-color: rgb(16 185 129 / 0.5);\n}\n.border-emerald-700\\/50 {\n  border-color: rgb(4 120 87 / 0.5);\n}\n.border-emerald-700\\/60 {\n  border-color: rgb(4 120 87 / 0.6);\n}\n.border-emerald-800\\/40 {\n  border-color: rgb(6 95 70 / 0.4);\n}\n.border-emerald-800\\/50 {\n  border-color: rgb(6 95 70 / 0.5);\n}\n.border-gray-200 {\n  --tw-border-opacity: 1;\n  border-color: rgb(229 231 235 / var(--tw-border-opacity, 1));\n}\n.border-gray-300 {\n  --tw-border-opacity: 1;\n  border-color: rgb(209 213 219 / var(--tw-border-opacity, 1));\n}\n.border-gray-300\\/60 {\n  border-color: rgb(209 213 219 / 0.6);\n}\n.border-gray-600 {\n  --tw-border-opacity: 1;\n  border-color: rgb(75 85 99 / var(--tw-border-opacity, 1));\n}\n.border-gray-700 {\n  --tw-border-opacity: 1;\n  border-color: rgb(55 65 81 / var(--tw-border-opacity, 1));\n}\n.border-gray-700\\/30 {\n  border-color: rgb(55 65 81 / 0.3);\n}\n.border-gray-700\\/40 {\n  border-color: rgb(55 65 81 / 0.4);\n}\n.border-gray-700\\/50 {\n  border-color: rgb(55 65 81 / 0.5);\n}\n.border-gray-700\\/60 {\n  border-color: rgb(55 65 81 / 0.6);\n}\n.border-gray-700\\/70 {\n  border-color: rgb(55 65 81 / 0.7);\n}\n.border-gray-700\\/80 {\n  border-color: rgb(55 65 81 / 0.8);\n}\n.border-gray-800 {\n  --tw-border-opacity: 1;\n  border-color: rgb(31 41 55 / var(--tw-border-opacity, 1));\n}\n.border-gray-900\\/40 {\n  border-color: rgb(17 24 39 / 0.4);\n}\n.border-green-500 {\n  --tw-border-opacity: 1;\n  border-color: rgb(34 197 94 / var(--tw-border-opacity, 1));\n}\n.border-green-500\\/50 {\n  border-color: rgb(34 197 94 / 0.5);\n}\n.border-indigo-100 {\n  --tw-border-opacity: 1;\n  border-color: rgb(224 231 255 / var(--tw-border-opacity, 1));\n}\n.border-indigo-200\\/60 {\n  border-color: rgb(199 210 254 / 0.6);\n}\n.border-indigo-200\\/70 {\n  border-color: rgb(199 210 254 / 0.7);\n}\n.border-indigo-500\\/30 {\n  border-color: rgb(99 102 241 / 0.3);\n}\n.border-indigo-700\\/40 {\n  border-color: rgb(67 56 202 / 0.4);\n}\n.border-indigo-700\\/50 {\n  border-color: rgb(67 56 202 / 0.5);\n}\n.border-indigo-700\\/60 {\n  border-color: rgb(67 56 202 / 0.6);\n}\n.border-indigo-800 {\n  --tw-border-opacity: 1;\n  border-color: rgb(55 48 163 / var(--tw-border-opacity, 1));\n}\n.border-indigo-800\\/40 {\n  border-color: rgb(55 48 163 / 0.4);\n}\n.border-indigo-900\\/40 {\n  border-color: rgb(49 46 129 / 0.4);\n}\n.border-purple-800\\/50 {\n  border-color: rgb(107 33 168 / 0.5);\n}\n.border-purple-800\\/80 {\n  border-color: rgb(107 33 168 / 0.8);\n}\n.border-red-300 {\n  --tw-border-opacity: 1;\n  border-color: rgb(252 165 165 / var(--tw-border-opacity, 1));\n}\n.border-red-500\\/50 {\n  border-color: rgb(239 68 68 / 0.5);\n}\n.border-red-700 {\n  --tw-border-opacity: 1;\n  border-color: rgb(185 28 28 / var(--tw-border-opacity, 1));\n}\n.border-red-700\\/50 {\n  border-color: rgb(185 28 28 / 0.5);\n}\n.border-red-800\\/60 {\n  border-color: rgb(153 27 27 / 0.6);\n}\n.border-rose-200 {\n  --tw-border-opacity: 1;\n  border-color: rgb(254 205 211 / var(--tw-border-opacity, 1));\n}\n.border-rose-500\\/50 {\n  border-color: rgb(244 63 94 / 0.5);\n}\n.border-rose-700\\/60 {\n  border-color: rgb(190 18 60 / 0.6);\n}\n.border-rose-700\\/80 {\n  border-color: rgb(190 18 60 / 0.8);\n}\n.border-rose-800 {\n  --tw-border-opacity: 1;\n  border-color: rgb(159 18 57 / var(--tw-border-opacity, 1));\n}\n.border-rose-800\\/60 {\n  border-color: rgb(159 18 57 / 0.6);\n}\n.border-rose-800\\/80 {\n  border-color: rgb(159 18 57 / 0.8);\n}\n.border-rose-900\\/60 {\n  border-color: rgb(136 19 55 / 0.6);\n}\n.border-sky-800\\/80 {\n  border-color: rgb(7 89 133 / 0.8);\n}\n.border-transparent {\n  border-color: transparent;\n}\n.border-yellow-200 {\n  --tw-border-opacity: 1;\n  border-color: rgb(254 240 138 / var(--tw-border-opacity, 1));\n}\n.border-yellow-500\\/50 {\n  border-color: rgb(234 179 8 / 0.5);\n}\n.bg-amber-50\\/60 {\n  background-color: rgb(255 251 235 / 0.6);\n}\n.bg-amber-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(217 119 6 / var(--tw-bg-opacity, 1));\n}\n.bg-amber-700 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(180 83 9 / var(--tw-bg-opacity, 1));\n}\n.bg-amber-900\\/50 {\n  background-color: rgb(120 53 15 / 0.5);\n}\n.bg-amber-950\\/20 {\n  background-color: rgb(69 26 3 / 0.2);\n}\n.bg-amber-950\\/30 {\n  background-color: rgb(69 26 3 / 0.3);\n}\n.bg-amber-950\\/60 {\n  background-color: rgb(69 26 3 / 0.6);\n}\n.bg-amber-950\\/80 {\n  background-color: rgb(69 26 3 / 0.8);\n}\n.bg-black\\/30 {\n  background-color: rgb(0 0 0 / 0.3);\n}\n.bg-black\\/75 {\n  background-color: rgb(0 0 0 / 0.75);\n}\n.bg-black\\/80 {\n  background-color: rgb(0 0 0 / 0.8);\n}\n.bg-black\\/85 {\n  background-color: rgb(0 0 0 / 0.85);\n}\n.bg-blue-100 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(219 234 254 / var(--tw-bg-opacity, 1));\n}\n.bg-blue-50\\/60 {\n  background-color: rgb(239 246 255 / 0.6);\n}\n.bg-blue-500 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(59 130 246 / var(--tw-bg-opacity, 1));\n}\n.bg-blue-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(37 99 235 / var(--tw-bg-opacity, 1));\n}\n.bg-blue-900\\/60 {\n  background-color: rgb(30 58 138 / 0.6);\n}\n.bg-blue-900\\/80 {\n  background-color: rgb(30 58 138 / 0.8);\n}\n.bg-blue-950\\/60 {\n  background-color: rgb(23 37 84 / 0.6);\n}\n.bg-blue-950\\/80 {\n  background-color: rgb(23 37 84 / 0.8);\n}\n.bg-cyan-500\\/20 {\n  background-color: rgb(6 182 212 / 0.2);\n}\n.bg-cyan-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(8 145 178 / var(--tw-bg-opacity, 1));\n}\n.bg-emerald-400 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(52 211 153 / var(--tw-bg-opacity, 1));\n}\n.bg-emerald-50\\/60 {\n  background-color: rgb(236 253 245 / 0.6);\n}\n.bg-emerald-500\\/20 {\n  background-color: rgb(16 185 129 / 0.2);\n}\n.bg-emerald-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(5 150 105 / var(--tw-bg-opacity, 1));\n}\n.bg-emerald-700\\/80 {\n  background-color: rgb(4 120 87 / 0.8);\n}\n.bg-emerald-900\\/40 {\n  background-color: rgb(6 78 59 / 0.4);\n}\n.bg-emerald-900\\/60 {\n  background-color: rgb(6 78 59 / 0.6);\n}\n.bg-emerald-950\\/40 {\n  background-color: rgb(2 44 34 / 0.4);\n}\n.bg-emerald-950\\/60 {\n  background-color: rgb(2 44 34 / 0.6);\n}\n.bg-emerald-950\\/80 {\n  background-color: rgb(2 44 34 / 0.8);\n}\n.bg-gray-100 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(243 244 246 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-200 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(229 231 235 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-200\\/80 {\n  background-color: rgb(229 231 235 / 0.8);\n}\n.bg-gray-300 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(209 213 219 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-300\\/50 {\n  background-color: rgb(209 213 219 / 0.5);\n}\n.bg-gray-50 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(249 250 251 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(75 85 99 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-700 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(55 65 81 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-700\\/70 {\n  background-color: rgb(55 65 81 / 0.7);\n}\n.bg-gray-800 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(31 41 55 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-800\\/40 {\n  background-color: rgb(31 41 55 / 0.4);\n}\n.bg-gray-800\\/50 {\n  background-color: rgb(31 41 55 / 0.5);\n}\n.bg-gray-800\\/60 {\n  background-color: rgb(31 41 55 / 0.6);\n}\n.bg-gray-800\\/70 {\n  background-color: rgb(31 41 55 / 0.7);\n}\n.bg-gray-800\\/80 {\n  background-color: rgb(31 41 55 / 0.8);\n}\n.bg-gray-800\\/90 {\n  background-color: rgb(31 41 55 / 0.9);\n}\n.bg-gray-900 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(17 24 39 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-900\\/30 {\n  background-color: rgb(17 24 39 / 0.3);\n}\n.bg-gray-900\\/40 {\n  background-color: rgb(17 24 39 / 0.4);\n}\n.bg-gray-900\\/50 {\n  background-color: rgb(17 24 39 / 0.5);\n}\n.bg-gray-900\\/60 {\n  background-color: rgb(17 24 39 / 0.6);\n}\n.bg-gray-900\\/70 {\n  background-color: rgb(17 24 39 / 0.7);\n}\n.bg-gray-900\\/80 {\n  background-color: rgb(17 24 39 / 0.8);\n}\n.bg-gray-900\\/90 {\n  background-color: rgb(17 24 39 / 0.9);\n}\n.bg-gray-900\\/95 {\n  background-color: rgb(17 24 39 / 0.95);\n}\n.bg-gray-950 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(3 7 18 / var(--tw-bg-opacity, 1));\n}\n.bg-gray-950\\/40 {\n  background-color: rgb(3 7 18 / 0.4);\n}\n.bg-gray-950\\/60 {\n  background-color: rgb(3 7 18 / 0.6);\n}\n.bg-gray-950\\/80 {\n  background-color: rgb(3 7 18 / 0.8);\n}\n.bg-gray-950\\/90 {\n  background-color: rgb(3 7 18 / 0.9);\n}\n.bg-green-400 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(74 222 128 / var(--tw-bg-opacity, 1));\n}\n.bg-green-500 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(34 197 94 / var(--tw-bg-opacity, 1));\n}\n.bg-green-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(22 163 74 / var(--tw-bg-opacity, 1));\n}\n.bg-green-900\\/30 {\n  background-color: rgb(20 83 45 / 0.3);\n}\n.bg-indigo-50\\/50 {\n  background-color: rgb(238 242 255 / 0.5);\n}\n.bg-indigo-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(79 70 229 / var(--tw-bg-opacity, 1));\n}\n.bg-indigo-700\\/80 {\n  background-color: rgb(67 56 202 / 0.8);\n}\n.bg-indigo-900\\/60 {\n  background-color: rgb(49 46 129 / 0.6);\n}\n.bg-indigo-950 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(30 27 75 / var(--tw-bg-opacity, 1));\n}\n.bg-indigo-950\\/40 {\n  background-color: rgb(30 27 75 / 0.4);\n}\n.bg-orange-500 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(249 115 22 / var(--tw-bg-opacity, 1));\n}\n.bg-orange-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(234 88 12 / var(--tw-bg-opacity, 1));\n}\n.bg-purple-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(147 51 234 / var(--tw-bg-opacity, 1));\n}\n.bg-purple-950\\/60 {\n  background-color: rgb(59 7 100 / 0.6);\n}\n.bg-purple-950\\/80 {\n  background-color: rgb(59 7 100 / 0.8);\n}\n.bg-red-50 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(254 242 242 / var(--tw-bg-opacity, 1));\n}\n.bg-red-500 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(239 68 68 / var(--tw-bg-opacity, 1));\n}\n.bg-red-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(220 38 38 / var(--tw-bg-opacity, 1));\n}\n.bg-red-900\\/30 {\n  background-color: rgb(127 29 29 / 0.3);\n}\n.bg-red-900\\/40 {\n  background-color: rgb(127 29 29 / 0.4);\n}\n.bg-red-900\\/80 {\n  background-color: rgb(127 29 29 / 0.8);\n}\n.bg-red-950\\/30 {\n  background-color: rgb(69 10 10 / 0.3);\n}\n.bg-red-950\\/60 {\n  background-color: rgb(69 10 10 / 0.6);\n}\n.bg-red-950\\/80 {\n  background-color: rgb(69 10 10 / 0.8);\n}\n.bg-rose-50 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(255 241 242 / var(--tw-bg-opacity, 1));\n}\n.bg-rose-500 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(244 63 94 / var(--tw-bg-opacity, 1));\n}\n.bg-rose-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(225 29 72 / var(--tw-bg-opacity, 1));\n}\n.bg-rose-900\\/60 {\n  background-color: rgb(136 19 55 / 0.6);\n}\n.bg-rose-950\\/20 {\n  background-color: rgb(76 5 25 / 0.2);\n}\n.bg-rose-950\\/80 {\n  background-color: rgb(76 5 25 / 0.8);\n}\n.bg-sky-950\\/80 {\n  background-color: rgb(8 47 73 / 0.8);\n}\n.bg-transparent {\n  background-color: transparent;\n}\n.bg-white {\n  --tw-bg-opacity: 1;\n  background-color: rgb(255 255 255 / var(--tw-bg-opacity, 1));\n}\n.bg-white\\/70 {\n  background-color: rgb(255 255 255 / 0.7);\n}\n.bg-yellow-50 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(254 252 232 / var(--tw-bg-opacity, 1));\n}\n.bg-yellow-500 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(234 179 8 / var(--tw-bg-opacity, 1));\n}\n.bg-yellow-600 {\n  --tw-bg-opacity: 1;\n  background-color: rgb(202 138 4 / var(--tw-bg-opacity, 1));\n}\n.bg-yellow-900\\/30 {\n  background-color: rgb(113 63 18 / 0.3);\n}\n.bg-gradient-to-br {\n  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));\n}\n.bg-gradient-to-r {\n  background-image: linear-gradient(to right, var(--tw-gradient-stops));\n}\n.from-blue-600 {\n  --tw-gradient-from: #2563eb var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(37 99 235 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-emerald-500 {\n  --tw-gradient-from: #10b981 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(16 185 129 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-emerald-500\\/30 {\n  --tw-gradient-from: rgb(16 185 129 / 0.3) var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(16 185 129 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-emerald-600 {\n  --tw-gradient-from: #059669 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(5 150 105 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-gray-900 {\n  --tw-gradient-from: #111827 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(17 24 39 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-gray-950 {\n  --tw-gradient-from: #030712 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(3 7 18 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-indigo-500 {\n  --tw-gradient-from: #6366f1 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(99 102 241 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.from-indigo-600 {\n  --tw-gradient-from: #4f46e5 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(79 70 229 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n.via-blue-950\\/60 {\n  --tw-gradient-to: rgb(23 37 84 / 0)  var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), rgb(23 37 84 / 0.6) var(--tw-gradient-via-position), var(--tw-gradient-to);\n}\n.via-cyan-500 {\n  --tw-gradient-to: rgb(6 182 212 / 0)  var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), #06b6d4 var(--tw-gradient-via-position), var(--tw-gradient-to);\n}\n.via-emerald-400 {\n  --tw-gradient-to: rgb(52 211 153 / 0)  var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), #34d399 var(--tw-gradient-via-position), var(--tw-gradient-to);\n}\n.via-gray-900 {\n  --tw-gradient-to: rgb(17 24 39 / 0)  var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), #111827 var(--tw-gradient-via-position), var(--tw-gradient-to);\n}\n.to-emerald-500\\/30 {\n  --tw-gradient-to: rgb(16 185 129 / 0.3) var(--tw-gradient-to-position);\n}\n.to-gray-900 {\n  --tw-gradient-to: #111827 var(--tw-gradient-to-position);\n}\n.to-gray-950 {\n  --tw-gradient-to: #030712 var(--tw-gradient-to-position);\n}\n.to-indigo-500 {\n  --tw-gradient-to: #6366f1 var(--tw-gradient-to-position);\n}\n.to-indigo-600 {\n  --tw-gradient-to: #4f46e5 var(--tw-gradient-to-position);\n}\n.to-purple-600 {\n  --tw-gradient-to: #9333ea var(--tw-gradient-to-position);\n}\n.to-purple-700 {\n  --tw-gradient-to: #7e22ce var(--tw-gradient-to-position);\n}\n.to-teal-600 {\n  --tw-gradient-to: #0d9488 var(--tw-gradient-to-position);\n}\n.to-teal-700 {\n  --tw-gradient-to: #0f766e var(--tw-gradient-to-position);\n}\n.p-0 {\n  padding: 0px;\n}\n.p-1 {\n  padding: 0.25rem;\n}\n.p-2 {\n  padding: 0.5rem;\n}\n.p-2\\.5 {\n  padding: 0.625rem;\n}\n.p-3 {\n  padding: 0.75rem;\n}\n.p-3\\.5 {\n  padding: 0.875rem;\n}\n.p-4 {\n  padding: 1rem;\n}\n.p-6 {\n  padding: 1.5rem;\n}\n.px-1 {\n  padding-left: 0.25rem;\n  padding-right: 0.25rem;\n}\n.px-1\\.5 {\n  padding-left: 0.375rem;\n  padding-right: 0.375rem;\n}\n.px-2 {\n  padding-left: 0.5rem;\n  padding-right: 0.5rem;\n}\n.px-2\\.5 {\n  padding-left: 0.625rem;\n  padding-right: 0.625rem;\n}\n.px-3 {\n  padding-left: 0.75rem;\n  padding-right: 0.75rem;\n}\n.px-4 {\n  padding-left: 1rem;\n  padding-right: 1rem;\n}\n.px-5 {\n  padding-left: 1.25rem;\n  padding-right: 1.25rem;\n}\n.px-6 {\n  padding-left: 1.5rem;\n  padding-right: 1.5rem;\n}\n.py-0\\.5 {\n  padding-top: 0.125rem;\n  padding-bottom: 0.125rem;\n}\n.py-1 {\n  padding-top: 0.25rem;\n  padding-bottom: 0.25rem;\n}\n.py-1\\.5 {\n  padding-top: 0.375rem;\n  padding-bottom: 0.375rem;\n}\n.py-10 {\n  padding-top: 2.5rem;\n  padding-bottom: 2.5rem;\n}\n.py-2 {\n  padding-top: 0.5rem;\n  padding-bottom: 0.5rem;\n}\n.py-2\\.5 {\n  padding-top: 0.625rem;\n  padding-bottom: 0.625rem;\n}\n.py-20 {\n  padding-top: 5rem;\n  padding-bottom: 5rem;\n}\n.py-3 {\n  padding-top: 0.75rem;\n  padding-bottom: 0.75rem;\n}\n.py-4 {\n  padding-top: 1rem;\n  padding-bottom: 1rem;\n}\n.py-5 {\n  padding-top: 1.25rem;\n  padding-bottom: 1.25rem;\n}\n.pb-1 {\n  padding-bottom: 0.25rem;\n}\n.pb-16 {\n  padding-bottom: 4rem;\n}\n.pb-2 {\n  padding-bottom: 0.5rem;\n}\n.pb-2\\.5 {\n  padding-bottom: 0.625rem;\n}\n.pb-3 {\n  padding-bottom: 0.75rem;\n}\n.pb-4 {\n  padding-bottom: 1rem;\n}\n.pl-1 {\n  padding-left: 0.25rem;\n}\n.pl-2 {\n  padding-left: 0.5rem;\n}\n.pl-4 {\n  padding-left: 1rem;\n}\n.pl-7 {\n  padding-left: 1.75rem;\n}\n.pl-8 {\n  padding-left: 2rem;\n}\n.pr-1 {\n  padding-right: 0.25rem;\n}\n.pr-3 {\n  padding-right: 0.75rem;\n}\n.pr-8 {\n  padding-right: 2rem;\n}\n.pt-1 {\n  padding-top: 0.25rem;\n}\n.pt-16 {\n  padding-top: 4rem;\n}\n.pt-2 {\n  padding-top: 0.5rem;\n}\n.pt-3 {\n  padding-top: 0.75rem;\n}\n.text-center {\n  text-align: center;\n}\n.text-right {\n  text-align: right;\n}\n.align-middle {\n  vertical-align: middle;\n}\n.font-display {\n  font-family: Orbitron, sans-serif;\n}\n.font-mono {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;\n}\n.font-sans {\n  font-family: Roboto, sans-serif;\n}\n.text-2xl {\n  font-size: 1.5rem;\n  line-height: 2rem;\n}\n.text-3xl {\n  font-size: 1.875rem;\n  line-height: 2.25rem;\n}\n.text-4xl {\n  font-size: 2.25rem;\n  line-height: 2.5rem;\n}\n.text-5xl {\n  font-size: 3rem;\n  line-height: 1;\n}\n.text-\\[10px\\] {\n  font-size: 10px;\n}\n.text-\\[11px\\] {\n  font-size: 11px;\n}\n.text-\\[9px\\] {\n  font-size: 9px;\n}\n.text-base {\n  font-size: 1rem;\n  line-height: 1.5rem;\n}\n.text-lg {\n  font-size: 1.125rem;\n  line-height: 1.75rem;\n}\n.text-sm {\n  font-size: 0.875rem;\n  line-height: 1.25rem;\n}\n.text-xl {\n  font-size: 1.25rem;\n  line-height: 1.75rem;\n}\n.text-xs {\n  font-size: 0.75rem;\n  line-height: 1rem;\n}\n.font-black {\n  font-weight: 900;\n}\n.font-bold {\n  font-weight: 700;\n}\n.font-extrabold {\n  font-weight: 800;\n}\n.font-medium {\n  font-weight: 500;\n}\n.font-normal {\n  font-weight: 400;\n}\n.font-semibold {\n  font-weight: 600;\n}\n.uppercase {\n  text-transform: uppercase;\n}\n.italic {\n  font-style: italic;\n}\n.leading-relaxed {\n  line-height: 1.625;\n}\n.tracking-tight {\n  letter-spacing: -0.025em;\n}\n.tracking-wide {\n  letter-spacing: 0.025em;\n}\n.tracking-wider {\n  letter-spacing: 0.05em;\n}\n.text-amber-100 {\n  --tw-text-opacity: 1;\n  color: rgb(254 243 199 / var(--tw-text-opacity, 1));\n}\n.text-amber-200 {\n  --tw-text-opacity: 1;\n  color: rgb(253 230 138 / var(--tw-text-opacity, 1));\n}\n.text-amber-300 {\n  --tw-text-opacity: 1;\n  color: rgb(252 211 77 / var(--tw-text-opacity, 1));\n}\n.text-amber-400 {\n  --tw-text-opacity: 1;\n  color: rgb(251 191 36 / var(--tw-text-opacity, 1));\n}\n.text-amber-500 {\n  --tw-text-opacity: 1;\n  color: rgb(245 158 11 / var(--tw-text-opacity, 1));\n}\n.text-amber-600 {\n  --tw-text-opacity: 1;\n  color: rgb(217 119 6 / var(--tw-text-opacity, 1));\n}\n.text-blue-100 {\n  --tw-text-opacity: 1;\n  color: rgb(219 234 254 / var(--tw-text-opacity, 1));\n}\n.text-blue-200 {\n  --tw-text-opacity: 1;\n  color: rgb(191 219 254 / var(--tw-text-opacity, 1));\n}\n.text-blue-300 {\n  --tw-text-opacity: 1;\n  color: rgb(147 197 253 / var(--tw-text-opacity, 1));\n}\n.text-blue-400 {\n  --tw-text-opacity: 1;\n  color: rgb(96 165 250 / var(--tw-text-opacity, 1));\n}\n.text-blue-500 {\n  --tw-text-opacity: 1;\n  color: rgb(59 130 246 / var(--tw-text-opacity, 1));\n}\n.text-blue-600 {\n  --tw-text-opacity: 1;\n  color: rgb(37 99 235 / var(--tw-text-opacity, 1));\n}\n.text-blue-800 {\n  --tw-text-opacity: 1;\n  color: rgb(30 64 175 / var(--tw-text-opacity, 1));\n}\n.text-cyan-300 {\n  --tw-text-opacity: 1;\n  color: rgb(103 232 249 / var(--tw-text-opacity, 1));\n}\n.text-cyan-400 {\n  --tw-text-opacity: 1;\n  color: rgb(34 211 238 / var(--tw-text-opacity, 1));\n}\n.text-emerald-100 {\n  --tw-text-opacity: 1;\n  color: rgb(209 250 229 / var(--tw-text-opacity, 1));\n}\n.text-emerald-300 {\n  --tw-text-opacity: 1;\n  color: rgb(110 231 183 / var(--tw-text-opacity, 1));\n}\n.text-emerald-400 {\n  --tw-text-opacity: 1;\n  color: rgb(52 211 153 / var(--tw-text-opacity, 1));\n}\n.text-emerald-500 {\n  --tw-text-opacity: 1;\n  color: rgb(16 185 129 / var(--tw-text-opacity, 1));\n}\n.text-gray-100 {\n  --tw-text-opacity: 1;\n  color: rgb(243 244 246 / var(--tw-text-opacity, 1));\n}\n.text-gray-200 {\n  --tw-text-opacity: 1;\n  color: rgb(229 231 235 / var(--tw-text-opacity, 1));\n}\n.text-gray-300 {\n  --tw-text-opacity: 1;\n  color: rgb(209 213 219 / var(--tw-text-opacity, 1));\n}\n.text-gray-400 {\n  --tw-text-opacity: 1;\n  color: rgb(156 163 175 / var(--tw-text-opacity, 1));\n}\n.text-gray-500 {\n  --tw-text-opacity: 1;\n  color: rgb(107 114 128 / var(--tw-text-opacity, 1));\n}\n.text-gray-600 {\n  --tw-text-opacity: 1;\n  color: rgb(75 85 99 / var(--tw-text-opacity, 1));\n}\n.text-gray-700 {\n  --tw-text-opacity: 1;\n  color: rgb(55 65 81 / var(--tw-text-opacity, 1));\n}\n.text-gray-800 {\n  --tw-text-opacity: 1;\n  color: rgb(31 41 55 / var(--tw-text-opacity, 1));\n}\n.text-gray-900 {\n  --tw-text-opacity: 1;\n  color: rgb(17 24 39 / var(--tw-text-opacity, 1));\n}\n.text-green-400 {\n  --tw-text-opacity: 1;\n  color: rgb(74 222 128 / var(--tw-text-opacity, 1));\n}\n.text-green-500 {\n  --tw-text-opacity: 1;\n  color: rgb(34 197 94 / var(--tw-text-opacity, 1));\n}\n.text-green-600 {\n  --tw-text-opacity: 1;\n  color: rgb(22 163 74 / var(--tw-text-opacity, 1));\n}\n.text-indigo-300 {\n  --tw-text-opacity: 1;\n  color: rgb(165 180 252 / var(--tw-text-opacity, 1));\n}\n.text-indigo-400 {\n  --tw-text-opacity: 1;\n  color: rgb(129 140 248 / var(--tw-text-opacity, 1));\n}\n.text-indigo-500 {\n  --tw-text-opacity: 1;\n  color: rgb(99 102 241 / var(--tw-text-opacity, 1));\n}\n.text-orange-400 {\n  --tw-text-opacity: 1;\n  color: rgb(251 146 60 / var(--tw-text-opacity, 1));\n}\n.text-purple-300 {\n  --tw-text-opacity: 1;\n  color: rgb(216 180 254 / var(--tw-text-opacity, 1));\n}\n.text-red-200 {\n  --tw-text-opacity: 1;\n  color: rgb(254 202 202 / var(--tw-text-opacity, 1));\n}\n.text-red-300 {\n  --tw-text-opacity: 1;\n  color: rgb(252 165 165 / var(--tw-text-opacity, 1));\n}\n.text-red-300\\/80 {\n  color: rgb(252 165 165 / 0.8);\n}\n.text-red-400 {\n  --tw-text-opacity: 1;\n  color: rgb(248 113 113 / var(--tw-text-opacity, 1));\n}\n.text-red-500 {\n  --tw-text-opacity: 1;\n  color: rgb(239 68 68 / var(--tw-text-opacity, 1));\n}\n.text-red-700 {\n  --tw-text-opacity: 1;\n  color: rgb(185 28 28 / var(--tw-text-opacity, 1));\n}\n.text-red-800 {\n  --tw-text-opacity: 1;\n  color: rgb(153 27 27 / var(--tw-text-opacity, 1));\n}\n.text-rose-100 {\n  --tw-text-opacity: 1;\n  color: rgb(255 228 230 / var(--tw-text-opacity, 1));\n}\n.text-rose-200 {\n  --tw-text-opacity: 1;\n  color: rgb(254 205 211 / var(--tw-text-opacity, 1));\n}\n.text-rose-300 {\n  --tw-text-opacity: 1;\n  color: rgb(253 164 175 / var(--tw-text-opacity, 1));\n}\n.text-rose-400 {\n  --tw-text-opacity: 1;\n  color: rgb(251 113 133 / var(--tw-text-opacity, 1));\n}\n.text-rose-500 {\n  --tw-text-opacity: 1;\n  color: rgb(244 63 94 / var(--tw-text-opacity, 1));\n}\n.text-rose-700 {\n  --tw-text-opacity: 1;\n  color: rgb(190 18 60 / var(--tw-text-opacity, 1));\n}\n.text-sky-300 {\n  --tw-text-opacity: 1;\n  color: rgb(125 211 252 / var(--tw-text-opacity, 1));\n}\n.text-sky-400 {\n  --tw-text-opacity: 1;\n  color: rgb(56 189 248 / var(--tw-text-opacity, 1));\n}\n.text-white {\n  --tw-text-opacity: 1;\n  color: rgb(255 255 255 / var(--tw-text-opacity, 1));\n}\n.text-yellow-200 {\n  --tw-text-opacity: 1;\n  color: rgb(254 240 138 / var(--tw-text-opacity, 1));\n}\n.text-yellow-200\\/80 {\n  color: rgb(254 240 138 / 0.8);\n}\n.text-yellow-300 {\n  --tw-text-opacity: 1;\n  color: rgb(253 224 71 / var(--tw-text-opacity, 1));\n}\n.text-yellow-400 {\n  --tw-text-opacity: 1;\n  color: rgb(250 204 21 / var(--tw-text-opacity, 1));\n}\n.text-yellow-600 {\n  --tw-text-opacity: 1;\n  color: rgb(202 138 4 / var(--tw-text-opacity, 1));\n}\n.text-yellow-700 {\n  --tw-text-opacity: 1;\n  color: rgb(161 98 7 / var(--tw-text-opacity, 1));\n}\n.underline {\n  text-decoration-line: underline;\n}\n.line-through {\n  text-decoration-line: line-through;\n}\n.placeholder-gray-400::-moz-placeholder {\n  --tw-placeholder-opacity: 1;\n  color: rgb(156 163 175 / var(--tw-placeholder-opacity, 1));\n}\n.placeholder-gray-400::placeholder {\n  --tw-placeholder-opacity: 1;\n  color: rgb(156 163 175 / var(--tw-placeholder-opacity, 1));\n}\n.placeholder-gray-500::-moz-placeholder {\n  --tw-placeholder-opacity: 1;\n  color: rgb(107 114 128 / var(--tw-placeholder-opacity, 1));\n}\n.placeholder-gray-500::placeholder {\n  --tw-placeholder-opacity: 1;\n  color: rgb(107 114 128 / var(--tw-placeholder-opacity, 1));\n}\n.opacity-0 {\n  opacity: 0;\n}\n.opacity-100 {\n  opacity: 1;\n}\n.shadow {\n  --tw-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);\n  --tw-shadow-colored: 0 1px 3px 0 var(--tw-shadow-color), 0 1px 2px -1px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-2xl {\n  --tw-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);\n  --tw-shadow-colored: 0 25px 50px -12px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-\\[0_0_6px_\\#34d399\\] {\n  --tw-shadow: 0 0 6px #34d399;\n  --tw-shadow-colored: 0 0 6px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-inner {\n  --tw-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05);\n  --tw-shadow-colored: inset 0 2px 4px 0 var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-lg {\n  --tw-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);\n  --tw-shadow-colored: 0 10px 15px -3px var(--tw-shadow-color), 0 4px 6px -4px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-md {\n  --tw-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);\n  --tw-shadow-colored: 0 4px 6px -1px var(--tw-shadow-color), 0 2px 4px -2px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-sm {\n  --tw-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);\n  --tw-shadow-colored: 0 1px 2px 0 var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-xl {\n  --tw-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);\n  --tw-shadow-colored: 0 20px 25px -5px var(--tw-shadow-color), 0 8px 10px -6px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n.shadow-emerald-900\\/40 {\n  --tw-shadow-color: rgb(6 78 59 / 0.4);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n.shadow-emerald-950\\/50 {\n  --tw-shadow-color: rgb(2 44 34 / 0.5);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n.shadow-emerald-950\\/60 {\n  --tw-shadow-color: rgb(2 44 34 / 0.6);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n.shadow-indigo-900\\/40 {\n  --tw-shadow-color: rgb(49 46 129 / 0.4);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n.shadow-indigo-950\\/50 {\n  --tw-shadow-color: rgb(30 27 75 / 0.5);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n.outline-none {\n  outline: 2px solid transparent;\n  outline-offset: 2px;\n}\n.outline {\n  outline-style: solid;\n}\n.ring {\n  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);\n  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(3px + var(--tw-ring-offset-width)) var(--tw-ring-color);\n  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);\n}\n.blur {\n  --tw-blur: blur(8px);\n  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);\n}\n.drop-shadow {\n  --tw-drop-shadow: drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06));\n  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);\n}\n.filter {\n  filter: var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow);\n}\n.backdrop-blur-md {\n  --tw-backdrop-blur: blur(12px);\n  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);\n  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);\n}\n.backdrop-blur-sm {\n  --tw-backdrop-blur: blur(4px);\n  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);\n  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);\n}\n.backdrop-blur-xl {\n  --tw-backdrop-blur: blur(24px);\n  -webkit-backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);\n  backdrop-filter: var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);\n}\n.transition {\n  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, -webkit-backdrop-filter;\n  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;\n  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter, -webkit-backdrop-filter;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;\n}\n.transition-all {\n  transition-property: all;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;\n}\n.transition-colors {\n  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;\n}\n.transition-opacity {\n  transition-property: opacity;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;\n}\n.transition-transform {\n  transition-property: transform;\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n  transition-duration: 150ms;\n}\n.duration-200 {\n  transition-duration: 200ms;\n}\n.duration-300 {\n  transition-duration: 300ms;\n}\n.ease-in {\n  transition-timing-function: cubic-bezier(0.4, 0, 1, 1);\n}\n.ease-in-out {\n  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);\n}\n.\\[appearance\\:textfield\\] {\n  -webkit-appearance: textfield;\n     -moz-appearance: textfield;\n          appearance: textfield;\n}\n.\\[overflow-wrap\\:anywhere\\] {\n  overflow-wrap: anywhere;\n}\n\n/* Orbitron font - embedded as base64 during build */\n@font-face {\n  font-family: "Orbitron";\n  src: url("data:font/ttf;base64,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AKQApQCmAKcAqACpAAEAGgBPAFcAWABaAFsAYABhAGIAYwBpAGoAawBsAG0AbwB2AHcAeAB5AHwAfQCCAIMAhACFAIgAAwAAAAEACAABABgACQBiAFoAUgBMAEYAQAA6ADQALgABAAkAAQAyADMATwBqAIIAgwCEAIgAAgCPAKkAAgCOAKcAAgCNAKYAAgCMAKUAAgCLAJoAAgCKAJAAAwBGAEwATgADAEUASwBNAAIAOgBKAAEAAAABAAgAAgBSACYAOwA8AD0APgA/AEAAQQBCAEMARABHAEgASQCRAJIAkwCUAJUAlgCXAJgAmQCbAJwAnQCeAJ8AoAChAKIAowCkAKgAtAC1ALYAtwDGAAEAJgAKABUAGgAbAB0AHgAgACgAKQAqADQANQA4AFcAWABaAFsAYABhAGIAYwBpAGsAbABtAG8AdgB3AHgAeQB8AH0AhQCsAK4AsQCzAL8AAAABAAAAAAIsAAAAFAAAAAAAAAAAABgBCgAAAAEAAgADAAQABQAGAAcACAAJAAoACwAMAA0ADgAPABAAEQASABMAFAAVABYAFwAYABkAGgAbABwAHQAeAB8AIAAhACIAIwAkACUAJgAnACgAKQAqACsALAAtAC4ALwAwADEAMgAzADQANQA2ADcAOAA5ADoAOwA8AD0APgA/AEAAQQBCAEMARABFAEYARwBIAEkASgBLAEwATQBOAE8AUABRAFIAUwBUAFUAVgBXAFgAWQBaAFsAXABdAF4AXwBgAGEAYgBjAGQAZQBmAGcAaABpAGoAawBsAG0AbgBvAHAAcQByAHMAdAB1AHYAdwB4AHkAegB7AHwAfQB+AH8AgACBAIIAgwCEAIUAhgCHAIgAiQCKAIsAjACNAI4AjwCQAJEAkgCTAJQAlQCWAJcAmACZAJoAmwCcAJ0AngCfAKAAoQCiAKMApAClAKYApwCoAKkAqgCrAKwArQCuAK8AsACxALIAswC0ALUAtgC3ALgAuQC6ALsAvAC9AL4AvwDAAMEAwgDDAMQAxQDGAMcAyADJAMoAywDMAM0AzgDPANAA0QDSANMA1ADVANYA1wDYANkA2gDbANwA3QDeAN8A4ADhAOIA4wDkAOUA5gDnAOgA6QDqAOsA7ADtAO4A7wDwAPEA8gDzAPQA9QD2APcA+AD5APoA+wD8AP0A/gD/AQABAQECAQMBBAEFAQYBBwEIAQkAAQAAAR4AAQAAAAwBCgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADqAAAAAADbAAAAAAAAAAAAAAAAAAAAAAAAACEAABUAAAAAAAAAIwAAAAAAAAAAAAAAAA4AAAApAAAAAAAA7gAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAD/AAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAATMiFJAAAAAAAAGQAAAAAREwAAAAAAAAAAZ2dISBgbMjIAAAAAFgAACwAAAAAA7wAAAAAAAAAAAAAAAABlQtUATwAAAAAAAAAAAAAAANvqAAAAAAEAAQAAQABAAAH0ABQDRAA6A0QAOgNEADoDRAA6A0QAOgNEADoDRAA6BV8ANgNAADsDNgA4AzYAOANCADoC/gA6Av4AOgL+ADoC/gA6Av4AOgLTADoDPgA4A1MAOQDWAEIA1gA+ANb/9QDW/+gA1gApAwwABAMdADkDCwA5A6AAOANAADgDQAA4AzwANgM8ADYDPAA2AzwANgM8ADYDPAA2BV4ANQMXADgDdAA2AzkAOAM2ADMDNgAzAvcAFAM8ADYDPAA2AzwANgM8ADYDPAA2A+sAIwSbACMDLAAuAyYAIAMmACADJgAgAzUAMwM1ADMDBgAEAzYANAMyADEChQADAz0ANgSDADYDOwA2AzgANgNkADYDOgA2AywALgMGADYEkwAxAz0ANgM4ADMDMgAxAwYANgMGAAAEkAAAAzsANQSDADUCtgA0ArYANAK2ADQCtgA0ArYANAK2ADQCtgA0BJoANQKbADYCtwAzArcAMwKbABcCtAAzArQAMwK0ADMCtAAzArQAMwGXADUCqwApApwANgDQADQA1gBCANYAPADW//MA1v/mANYAJwDv/0UChgA2AS4ANAPSADYCuAA2ArgANgK0ADMCtAAzArQAMwK0ADMCtAAzArQAMwSZADQCmAA2ApgAFAIAADQCrgAwAq4AMANBADkBmgA1ArcANQK3ADUCtwA1ArcANQK3ADUDFgAVBC8AIwK0AC4CrQAqAq0AKgKtACoCugA2AroANgK1ADMCnQA2ArkANQPSADUCugA2ArQAMwLVADUCvAA2ArUAMwLBADYCfgA2Ak8ANgKyADMCywA2ANYANgKRAAUCqgA2ApMANgM4ADYCxQA2ArQAMwKUADYDAgAzArwANgKvADEChAAWArcANQMhABUENgAiArQALgKwABICugA2A0IAOQGHAAEDPgA5AzoANQLaAAYDPgA5AzQAOQKUAAMDQgA5AzwAMwMvADEC0wAJAwMALgMQAAwA1gA2AMEANgDWADYAwQAzAj4ANgDcADoA0gA1AqYAHwKjABMBcwCQAesAGQMdACACCQAGAggABQKbABsBFQA0ARYAOAEhABcBIQAzARMANgEUADMCBQA7AsQANgM2ADYDPAA2AWsALwFrADYAqAAhAKYANgF0ADsA4AA7ARAAAAEQAAADHwAjAnwAIQMUACIC3gAnAbEAEQIFADsCIgA1AfwAEgJ+ADsB2wA7AdkABQGUABgDxgAwA0AANgOqADUDQQA4AbcALQDWADYAAP97AAD/1gAA/7wAAP/RAAD/iQAA/5sAAP+uAAD/VgAAAW8B0gBkAOgASgE7AGYA1QA8AbkAZAEpADABHwAoAOkAIgGTACAB9ABXANUALwH0AL0DAwAuAxAADAMvADECmwAbAtMACQSQAAAEkwAxAwYANgAEADYAAgAAAAAAAP+cADIAAAAAAAAAAAAAAAAAAAAAAAAAAAEKAAAAJADJAMcAYgCtAGMArgCQACUAJgBkACcAKABlAMgAygDLACkAKgArACwAzADNAM4AzwAtAC4ALwAwADEAZgAyANAA0QBnANMArwCwADMANAA1ADYA5AA3ADgA1ADVAGgA1gA5ADoAOwA8AOsAuwA9AOYBAgEDAQQBBQEGAQcBCAEJAQoBCwEMAQ0BDgEPARABEQESARMBFAEVARYARABpAGsAbABqAG4AbQCgAEUARgBvAEcASABwAHIAcwBxAEkASgBLAEwA1wB0AHYAdwB1AE0ATgBPAFAAUQB4AFIAeQB7AHwAegB9ALEAUwBUAFUAVgDlAIkAVwBYAH4AgACBAH8AWQBaAFsAXADsALoAXQDnARcBGAEZARoBGwEcAR0BHgEfASABIQEiASMBJAElASYBJwEoASkBKgErASwBLQEuAS8BMAExATIBMwE0ATUBNgATABQAFQAWABcAGAAZABoAGwAcATcBOAE5AToAEQAPAB0AHgCrAAQAowAiAKIAhwANAAYAEgA/ATsACwAMAF4AYAA+AEAAEACyALMAQgC0ALUAtgC3AAUACgADATwBPQCEAAcAhQAOAO8A8AC4ACAAIQAfAGEACAAjAAkAiACDAF8BPgE/AUABQQFCAUMBRAFFAUYAjgDcAEMAjQDYAOEA2wDdANkA2gDeAOABRwFIAUkBSgFLAUwBTQFOAU8BUAVBLmFsdAVDLmFsdAVJLmFsdAVKLmFsdAVLLmFsdAVNLmFsdAVOLmFsdAVPLmFsdAVRLmFsdAVSLmFsdAVTLmFsdAVWLmFsdAVXLmFsdAVYLmFsdAVZLmFsdAVaLmFsdAZBLmFsdDIGVi5hbHQyBlcuYWx0MgZWLmFsdDMGVy5hbHQ0BWEuYWx0BWsuYWx0BXYuYWx0BXcuYWx0BXguYWx0BXouYWx0BGEuc2MEYi5zYwRjLnNjBGQuc2MEZS5zYwRmLnNjBGcuc2MEaC5zYwRpLnNjBGouc2MEay5zYwRsLnNjBG0uc2MEbi5zYwRvLnNjBHAuc2MEcS5zYwRyLnNjBHMuc2MEdC5zYwR1LnNjBHYuc2MEdy5zYwR4LnNjBHkuc2MEei5zYwd0d28uYWx0CGZvdXIuYWx0CXNldmVuLmFsdAhuaW5lLmFsdAxxdWVzdGlvbi5hbHQHdW5pMDBBMARFdXJvB3VuaTAzMDgHdW5pMDMwNwlncmF2ZWNvbWIJYWN1dGVjb21iB3VuaTAzMDIHdW5pMDMwQwd1bmkwMzBBCXRpbGRlY29tYgd1bmkwMzI3B3VuaUUwMDIHdW5pRTAwMwd1bmlFMDA1B3VuaUUwMDYHdW5pRTAwNwd1bmlFMDA4B3VuaUUwMDkHdW5pRTAwQQd1bmlFMDBCB3VuaUUwMEMAAAAAGwFKAAMAAQQJAAAA9gOoAAMAAQQJAAEAEAOYAAMAAQQJAAIADgOKAAMAAQQJAAMANgNUAAMAAQQJAAQAIAM0AAMAAQQJAAUAGgMaAAMAAQQJAAYAIAL6AAMAAQQJAAgANgLEAAMAAQQJAAkAHAKoAAMAAQQJAAsAUAJYAAMAAQQJAAwAHgI6AAMAAQQJAA0BIAEaAAMAAQQJAA4ANADmAAMAAQQJABkAEAOYAAMAAQQJAQAADADaAAMAAQQJAQEADgOKAAMAAQQJAQIADADOAAMAAQQJAQMAEAC+AAMAAQQJAQQACAC2AAMAAQQJAQUAEgCkAAMAAQQJAQYACgCaAAMAAQQJAQcAIAL6AAMAAQQJAQgAHgB8AAMAAQQJAQkAIgBaAAMAAQQJAQoAGgBAAAMAAQQJAQsAJAAcAAMAAQQJAQwAHAAAAE8AcgBiAGkAdAByAG8AbgAtAEIAbABhAGMAawBPAHIAYgBpAHQAcgBvAG4ALQBFAHgAdAByAGEAQgBvAGwAZABPAHIAYgBpAHQAcgBvAG4ALQBCAG8AbABkAE8AcgBiAGkAdAByAG8AbgAtAFMAZQBtAGkAQgBvAGwAZABPAHIAYgBpAHQAcgBvAG4ALQBNAGUAZABpAHUAbQBCAGwAYQBjAGsARQB4AHQAcgBhAEIAbwBsAGQAQgBvAGwAZABTAGUAbQBpAEIAbwBsAGQATQBlAGQAaQB1AG0AVwBlAGkAZwBoAHQAaAB0AHQAcAA6AC8ALwBzAGMAcgBpAHAAdABzAC4AcwBpAGwALgBvAHIAZwAvAE8ARgBMAFQAaABpAHMAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAaQBzACAAbABpAGMAZQBuAHMAZQBkACAAdQBuAGQAZQByACAAdABoAGUAIABTAEkATAAgAE8AcABlAG4AIABGAG8AbgB0ACAATABpAGMAZQBuAHMAZQAsACAAVgBlAHIAcwBpAG8AbgAgADEALgAxAC4AIABUAGgAaQBzACAAbABpAGMAZQBuAHMAZQAgAGkAcwAgAGEAdgBhAGkAbABhAGIAbABlACAAdwBpAHQAaAAgAGEAIABGAEEAUQAgAGEAdAA6ACAAaAB0AHQAcAA6AC8ALwBzAGMAcgBpAHAAdABzAC4AcwBpAGwALgBvAHIAZwAvAE8ARgBMAGgAdAB0AHAAOgAvAC8AbQBhAHQAdAAuAGMAYwAvAGgAdAB0AHAAcwA6AC8ALwB3AHcAdwAuAHQAaABlAGwAZQBhAGcAdQBlAG8AZgBtAG8AdgBlAGEAYgBsAGUAdAB5AHAAZQAuAGMAbwBtAC8ATQBhAHQAdAAgAE0AYwBJAG4AZQByAG4AZQB5AFQAaABlACAATABlAGEAZwB1AGUAIABvAGYAIABNAG8AdgBlAGEAYgBsAGUAIABUAHkAcABlAE8AcgBiAGkAdAByAG8AbgAtAFIAZQBnAHUAbABhAHIAVgBlAHIAcwBpAG8AbgAgADIALgAwADAAMQBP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") format("truetype");\n  font-weight: 400;\n  font-style: normal;\n  font-display: swap;\n}\n\n/* Orbitron display font for digital readouts */\n.orbitron-display {\n  font-family: "Orbitron", sans-serif;\n  font-optical-sizing: auto;\n  font-weight: 400;\n  font-style: normal;\n}\n\n/* Override GeoFS default positioning for our assistant menu */\n.geofs-efi-list {\n  position: relative !important;\n  left: auto !important;\n  top: auto !important;\n  transform: none !important;\n}\n\n/* Custom scrollbar styling for assistant menu */\n.geofs-efi-list::-webkit-scrollbar {\n  width: 6px;\n}\n\n.geofs-efi-list::-webkit-scrollbar-track {\n  background: transparent;\n}\n\n.geofs-efi-list::-webkit-scrollbar-thumb {\n  background-color: #4b5563;\n  border-radius: 3px;\n}\n\n.hover\\:border-emerald-500\\/50:hover {\n  border-color: rgb(16 185 129 / 0.5);\n}\n\n.hover\\:border-emerald-500\\/60:hover {\n  border-color: rgb(16 185 129 / 0.6);\n}\n\n.hover\\:border-gray-700:hover {\n  --tw-border-opacity: 1;\n  border-color: rgb(55 65 81 / var(--tw-border-opacity, 1));\n}\n\n.hover\\:border-indigo-500\\/50:hover {\n  border-color: rgb(99 102 241 / 0.5);\n}\n\n.hover\\:bg-amber-500:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(245 158 11 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-amber-600:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(217 119 6 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-blue-500:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(59 130 246 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-blue-600:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(37 99 235 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-blue-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(29 78 216 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-emerald-500:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(16 185 129 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-emerald-600:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(5 150 105 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-emerald-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(4 120 87 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-emerald-800\\/60:hover {\n  background-color: rgb(6 95 70 / 0.6);\n}\n\n.hover\\:bg-gray-300:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(209 213 219 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-gray-400\\/50:hover {\n  background-color: rgb(156 163 175 / 0.5);\n}\n\n.hover\\:bg-gray-600:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(75 85 99 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-gray-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(55 65 81 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-gray-800:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(31 41 55 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-gray-900\\/70:hover {\n  background-color: rgb(17 24 39 / 0.7);\n}\n\n.hover\\:bg-green-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(21 128 61 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-indigo-500:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(99 102 241 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-indigo-600:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(79 70 229 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-indigo-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(67 56 202 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-indigo-900:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(49 46 129 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-orange-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(194 65 12 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-purple-500:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(168 85 247 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-red-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(185 28 28 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-red-800\\/70:hover {\n  background-color: rgb(153 27 27 / 0.7);\n}\n\n.hover\\:bg-red-900:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(127 29 29 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-red-950\\/50:hover {\n  background-color: rgb(69 10 10 / 0.5);\n}\n\n.hover\\:bg-rose-500:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(244 63 94 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-rose-900:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(136 19 55 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:bg-yellow-700:hover {\n  --tw-bg-opacity: 1;\n  background-color: rgb(161 98 7 / var(--tw-bg-opacity, 1));\n}\n\n.hover\\:from-blue-500:hover {\n  --tw-gradient-from: #3b82f6 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(59 130 246 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n\n.hover\\:from-emerald-500:hover {\n  --tw-gradient-from: #10b981 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(16 185 129 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n\n.hover\\:from-indigo-500:hover {\n  --tw-gradient-from: #6366f1 var(--tw-gradient-from-position);\n  --tw-gradient-to: rgb(99 102 241 / 0) var(--tw-gradient-to-position);\n  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);\n}\n\n.hover\\:to-indigo-500:hover {\n  --tw-gradient-to: #6366f1 var(--tw-gradient-to-position);\n}\n\n.hover\\:to-purple-500:hover {\n  --tw-gradient-to: #a855f7 var(--tw-gradient-to-position);\n}\n\n.hover\\:to-teal-500:hover {\n  --tw-gradient-to: #14b8a6 var(--tw-gradient-to-position);\n}\n\n.hover\\:text-gray-200:hover {\n  --tw-text-opacity: 1;\n  color: rgb(229 231 235 / var(--tw-text-opacity, 1));\n}\n\n.hover\\:text-gray-900:hover {\n  --tw-text-opacity: 1;\n  color: rgb(17 24 39 / var(--tw-text-opacity, 1));\n}\n\n.hover\\:text-indigo-300:hover {\n  --tw-text-opacity: 1;\n  color: rgb(165 180 252 / var(--tw-text-opacity, 1));\n}\n\n.hover\\:text-red-300:hover {\n  --tw-text-opacity: 1;\n  color: rgb(252 165 165 / var(--tw-text-opacity, 1));\n}\n\n.hover\\:text-white:hover {\n  --tw-text-opacity: 1;\n  color: rgb(255 255 255 / var(--tw-text-opacity, 1));\n}\n\n.hover\\:underline:hover {\n  text-decoration-line: underline;\n}\n\n.hover\\:shadow-xl:hover {\n  --tw-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);\n  --tw-shadow-colored: 0 20px 25px -5px var(--tw-shadow-color), 0 8px 10px -6px var(--tw-shadow-color);\n  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);\n}\n\n.hover\\:shadow-black\\/50:hover {\n  --tw-shadow-color: rgb(0 0 0 / 0.5);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n\n.hover\\:shadow-emerald-900\\/50:hover {\n  --tw-shadow-color: rgb(6 78 59 / 0.5);\n  --tw-shadow: var(--tw-shadow-colored);\n}\n\n.focus\\:border-cyan-500:focus {\n  --tw-border-opacity: 1;\n  border-color: rgb(6 182 212 / var(--tw-border-opacity, 1));\n}\n\n.focus\\:border-emerald-500:focus {\n  --tw-border-opacity: 1;\n  border-color: rgb(16 185 129 / var(--tw-border-opacity, 1));\n}\n\n.focus\\:border-indigo-500:focus {\n  --tw-border-opacity: 1;\n  border-color: rgb(99 102 241 / var(--tw-border-opacity, 1));\n}\n\n.focus\\:outline-none:focus {\n  outline: 2px solid transparent;\n  outline-offset: 2px;\n}\n\n.focus\\:ring-0:focus {\n  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);\n  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(0px + var(--tw-ring-offset-width)) var(--tw-ring-color);\n  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);\n}\n\n.active\\:scale-95:active {\n  --tw-scale-x: .95;\n  --tw-scale-y: .95;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n\n.active\\:scale-\\[0\\.98\\]:active {\n  --tw-scale-x: 0.98;\n  --tw-scale-y: 0.98;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n\n.disabled\\:opacity-50:disabled {\n  opacity: 0.5;\n}\n\n.group\\/engine[open] .group-open\\/engine\\:rotate-180 {\n  --tw-rotate: 180deg;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n\n.group[open] .group-open\\:rotate-180 {\n  --tw-rotate: 180deg;\n  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));\n}\n\n.group:hover .group-hover\\:text-indigo-400 {\n  --tw-text-opacity: 1;\n  color: rgb(129 140 248 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:border-amber-800\\/40:is(.dark *) {\n  border-color: rgb(146 64 14 / 0.4);\n}\n\n.dark\\:border-blue-800\\/40:is(.dark *) {\n  border-color: rgb(30 64 175 / 0.4);\n}\n\n.dark\\:border-emerald-800\\/40:is(.dark *) {\n  border-color: rgb(6 95 70 / 0.4);\n}\n\n.dark\\:border-gray-600:is(.dark *) {\n  --tw-border-opacity: 1;\n  border-color: rgb(75 85 99 / var(--tw-border-opacity, 1));\n}\n\n.dark\\:border-gray-700:is(.dark *) {\n  --tw-border-opacity: 1;\n  border-color: rgb(55 65 81 / var(--tw-border-opacity, 1));\n}\n\n.dark\\:border-gray-700\\/60:is(.dark *) {\n  border-color: rgb(55 65 81 / 0.6);\n}\n\n.dark\\:border-indigo-800\\/40:is(.dark *) {\n  border-color: rgb(55 48 163 / 0.4);\n}\n\n.dark\\:border-indigo-900\\/50:is(.dark *) {\n  border-color: rgb(49 46 129 / 0.5);\n}\n\n.dark\\:border-red-700:is(.dark *) {\n  --tw-border-opacity: 1;\n  border-color: rgb(185 28 28 / var(--tw-border-opacity, 1));\n}\n\n.dark\\:border-rose-900\\/50:is(.dark *) {\n  border-color: rgb(136 19 55 / 0.5);\n}\n\n.dark\\:border-yellow-800:is(.dark *) {\n  --tw-border-opacity: 1;\n  border-color: rgb(133 77 14 / var(--tw-border-opacity, 1));\n}\n\n.dark\\:bg-amber-950\\/20:is(.dark *) {\n  background-color: rgb(69 26 3 / 0.2);\n}\n\n.dark\\:bg-black:is(.dark *) {\n  --tw-bg-opacity: 1;\n  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));\n}\n\n.dark\\:bg-black\\/30:is(.dark *) {\n  background-color: rgb(0 0 0 / 0.3);\n}\n\n.dark\\:bg-black\\/70:is(.dark *) {\n  background-color: rgb(0 0 0 / 0.7);\n}\n\n.dark\\:bg-blue-900\\/60:is(.dark *) {\n  background-color: rgb(30 58 138 / 0.6);\n}\n\n.dark\\:bg-blue-950\\/20:is(.dark *) {\n  background-color: rgb(23 37 84 / 0.2);\n}\n\n.dark\\:bg-emerald-950\\/20:is(.dark *) {\n  background-color: rgb(2 44 34 / 0.2);\n}\n\n.dark\\:bg-gray-600:is(.dark *) {\n  --tw-bg-opacity: 1;\n  background-color: rgb(75 85 99 / var(--tw-bg-opacity, 1));\n}\n\n.dark\\:bg-gray-800:is(.dark *) {\n  --tw-bg-opacity: 1;\n  background-color: rgb(31 41 55 / var(--tw-bg-opacity, 1));\n}\n\n.dark\\:bg-gray-800\\/60:is(.dark *) {\n  background-color: rgb(31 41 55 / 0.6);\n}\n\n.dark\\:bg-gray-900:is(.dark *) {\n  --tw-bg-opacity: 1;\n  background-color: rgb(17 24 39 / var(--tw-bg-opacity, 1));\n}\n\n.dark\\:bg-gray-900\\/70:is(.dark *) {\n  background-color: rgb(17 24 39 / 0.7);\n}\n\n.dark\\:bg-indigo-950\\/20:is(.dark *) {\n  background-color: rgb(30 27 75 / 0.2);\n}\n\n.dark\\:bg-red-900\\/30:is(.dark *) {\n  background-color: rgb(127 29 29 / 0.3);\n}\n\n.dark\\:bg-rose-950\\/30:is(.dark *) {\n  background-color: rgb(76 5 25 / 0.3);\n}\n\n.dark\\:bg-yellow-900\\/20:is(.dark *) {\n  background-color: rgb(113 63 18 / 0.2);\n}\n\n.dark\\:text-amber-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(251 191 36 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-blue-200:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(191 219 254 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-blue-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(96 165 250 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-emerald-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(52 211 153 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-gray-200:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(229 231 235 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-gray-300:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(209 213 219 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-gray-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(156 163 175 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-gray-500:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(107 114 128 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-green-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(74 222 128 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-red-200:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(254 202 202 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-red-300:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(252 165 165 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-rose-300:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(253 164 175 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-rose-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(251 113 133 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-white:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(255 255 255 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-yellow-300:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(253 224 71 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:text-yellow-400:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(250 204 21 / var(--tw-text-opacity, 1));\n}\n\n.dark\\:hover\\:bg-gray-700:hover:is(.dark *) {\n  --tw-bg-opacity: 1;\n  background-color: rgb(55 65 81 / var(--tw-bg-opacity, 1));\n}\n\n.dark\\:hover\\:bg-gray-700\\/50:hover:is(.dark *) {\n  background-color: rgb(55 65 81 / 0.5);\n}\n\n.dark\\:hover\\:text-white:hover:is(.dark *) {\n  --tw-text-opacity: 1;\n  color: rgb(255 255 255 / var(--tw-text-opacity, 1));\n}\n\n@media (min-width: 640px) {\n\n  .sm\\:grid-cols-4 {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n}\n\n@media (min-width: 768px) {\n\n  .md\\:grid-cols-2 {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n\n  .md\\:grid-cols-3 {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n\n  .md\\:grid-cols-4 {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n\n  .md\\:p-6 {\n    padding: 1.5rem;\n  }\n}\n\n@media (min-width: 1024px) {\n\n  .lg\\:col-span-5 {\n    grid-column: span 5 / span 5;\n  }\n\n  .lg\\:col-span-7 {\n    grid-column: span 7 / span 7;\n  }\n\n  .lg\\:grid-cols-12 {\n    grid-template-columns: repeat(12, minmax(0, 1fr));\n  }\n\n  .lg\\:grid-cols-3 {\n    grid-template-columns: repeat(3, minmax(0, 1fr));\n  }\n}\n\n.\\[\\&\\:\\:-webkit-details-marker\\]\\:hidden::-webkit-details-marker {\n  display: none;\n}\n\n.\\[\\&\\:\\:-webkit-inner-spin-button\\]\\:appearance-none::-webkit-inner-spin-button {\n  -webkit-appearance: none;\n          appearance: none;\n}\n\n.\\[\\&\\:\\:-webkit-outer-spin-button\\]\\:appearance-none::-webkit-outer-spin-button {\n  -webkit-appearance: none;\n          appearance: none;\n}', {});
})();
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
const sharedConfig = {
  context: void 0,
  registry: void 0,
  effects: void 0,
  done: false,
  getContextId() {
    return getContextId(this.context.count);
  },
  getNextContextId() {
    return getContextId(this.context.count++);
  }
};
function getContextId(count) {
  const num = String(count), len = num.length - 1;
  return sharedConfig.context.id + (len ? String.fromCharCode(96 + len) : "") + num;
}
function setHydrateContext(context) {
  sharedConfig.context = context;
}
const IS_DEV = false;
const equalFn = (a, b) => a === b;
const $PROXY = Symbol("solid-proxy");
const SUPPORTS_PROXY = typeof Proxy === "function";
const $TRACK = Symbol("solid-track");
const signalOptions = {
  equals: equalFn
};
let runEffects = runQueue;
const STALE = 1;
const PENDING = 2;
const UNOWNED = {
  owned: null,
  cleanups: null,
  context: null,
  owner: null
};
const NO_INIT = {};
var Owner = null;
let Transition = null;
let ExternalSourceConfig = null;
let Listener = null;
let Updates = null;
let Effects = null;
let ExecCount = 0;
function createRoot(fn, detachedOwner) {
  const listener = Listener, owner = Owner, unowned = fn.length === 0, current = detachedOwner === void 0 ? owner : detachedOwner, root2 = unowned ? UNOWNED : {
    owned: null,
    cleanups: null,
    context: current ? current.context : null,
    owner: current
  }, updateFn = unowned ? fn : () => fn(createDisposer(root2));
  Owner = root2;
  Listener = null;
  try {
    return runUpdates(updateFn, true);
  } finally {
    Listener = listener;
    Owner = owner;
  }
}
function createDisposer(root2) {
  return () => untrack(() => cleanNode(root2));
}
function createSignal(value, options2) {
  options2 = options2 ? Object.assign({}, signalOptions, options2) : signalOptions;
  const s = {
    value,
    observers: null,
    observerSlots: null,
    comparator: options2.equals || void 0
  };
  const setter = (value2) => {
    if (typeof value2 === "function") {
      value2 = value2(s.value);
    }
    return writeSignal(s, value2);
  };
  return [readSignal.bind(s), setter];
}
function createComputed(fn, value, options2) {
  const c = createComputation(fn, value, true, STALE);
  updateComputation(c);
}
function createRenderEffect(fn, value, options2) {
  const c = createComputation(fn, value, false, STALE);
  updateComputation(c);
}
function createEffect(fn, value, options2) {
  runEffects = runUserEffects;
  const c = createComputation(fn, value, false, STALE), s = SuspenseContext && useContext(SuspenseContext);
  if (s) c.suspense = s;
  if (!options2 || !options2.render) c.user = true;
  Effects ? Effects.push(c) : updateComputation(c);
}
function createMemo(fn, value, options2) {
  options2 = options2 ? Object.assign({}, signalOptions, options2) : signalOptions;
  const c = createComputation(fn, value, true, 0);
  c.observers = null;
  c.observerSlots = null;
  c.comparator = options2.equals || void 0;
  updateComputation(c);
  return readSignal.bind(c);
}
function isPromise(v) {
  return v && typeof v === "object" && "then" in v;
}
function createResource(pSource, pFetcher, pOptions) {
  let source;
  let fetcher;
  let options2;
  {
    source = true;
    fetcher = pSource;
    options2 = {};
  }
  let pr = null, initP = NO_INIT, id = null, scheduled = false, resolved = "initialValue" in options2, dynamic = typeof source === "function" && createMemo(source);
  const contexts = /* @__PURE__ */ new Set(), [value, setValue] = (options2.storage || createSignal)(options2.initialValue), [error, setError] = createSignal(void 0), [track, trigger] = createSignal(void 0, {
    equals: false
  }), [state, setState] = createSignal(resolved ? "ready" : "unresolved");
  if (Owner) onCleanup(() => {
    for (const c of contexts.keys()) c.decrement();
    contexts.clear();
    pr = null;
  });
  if (sharedConfig.context) {
    id = sharedConfig.getNextContextId();
    if (options2.ssrLoadFrom === "initial") initP = options2.initialValue;
    else if (sharedConfig.load && sharedConfig.has(id)) initP = sharedConfig.load(id);
  }
  function loadEnd(p, v, error2, key) {
    if (pr === p) {
      pr = null;
      key !== void 0 && (resolved = true);
      if ((p === initP || v === initP) && options2.onHydrated) queueMicrotask(() => options2.onHydrated(key, {
        value: v
      }));
      initP = NO_INIT;
      completeLoad(v, error2);
    }
    return v;
  }
  function completeLoad(v, err) {
    runUpdates(() => {
      if (err === void 0) setValue(() => v);
      setState(err !== void 0 ? "errored" : resolved ? "ready" : "unresolved");
      setError(err);
      for (const c of contexts.keys()) c.decrement();
      contexts.clear();
    }, false);
  }
  function read() {
    const c = SuspenseContext && useContext(SuspenseContext), v = value(), err = error();
    if (err !== void 0 && !pr) throw err;
    if (Listener && !Listener.user && c) {
      createComputed(() => {
        track();
        if (pr) {
          if (c.resolved && Transition) ;
          else if (!contexts.has(c)) {
            c.increment();
            contexts.add(c);
          }
        }
      });
    }
    return v;
  }
  function load(refetching = true) {
    if (refetching !== false && scheduled) return;
    scheduled = false;
    const lookup = dynamic ? dynamic() : source;
    if (lookup == null || lookup === false) {
      loadEnd(pr, untrack(value));
      return;
    }
    let error2;
    const p = initP !== NO_INIT ? initP : untrack(() => {
      try {
        return fetcher(lookup, {
          value: value(),
          refetching
        });
      } catch (fetcherError) {
        error2 = fetcherError;
      }
    });
    if (error2 !== void 0) {
      loadEnd(pr, void 0, castError(error2), lookup);
      return;
    } else if (!isPromise(p)) {
      loadEnd(pr, p, void 0, lookup);
      return p;
    }
    pr = p;
    if ("v" in p) {
      if (p.s === 1) loadEnd(pr, p.v, void 0, lookup);
      else loadEnd(pr, void 0, castError(p.v), lookup);
      return p;
    }
    scheduled = true;
    queueMicrotask(() => scheduled = false);
    runUpdates(() => {
      setState(resolved ? "refreshing" : "pending");
      trigger();
    }, false);
    return p.then((v) => loadEnd(p, v, void 0, lookup), (e) => loadEnd(p, void 0, castError(e), lookup));
  }
  Object.defineProperties(read, {
    state: {
      get: () => state()
    },
    error: {
      get: () => error()
    },
    loading: {
      get() {
        const s = state();
        return s === "pending" || s === "refreshing";
      }
    },
    latest: {
      get() {
        if (!resolved) return read();
        const err = error();
        if (err && !pr) throw err;
        return value();
      }
    }
  });
  let owner = Owner;
  if (dynamic) createComputed(() => (owner = Owner, load(false)));
  else load(false);
  return [read, {
    refetch: (info) => runWithOwner(owner, () => load(info)),
    mutate: setValue
  }];
}
function batch(fn) {
  return runUpdates(fn, false);
}
function untrack(fn) {
  if (Listener === null) return fn();
  const listener = Listener;
  Listener = null;
  try {
    if (ExternalSourceConfig) ;
    return fn();
  } finally {
    Listener = listener;
  }
}
function on(deps, fn, options2) {
  const isArray = Array.isArray(deps);
  let prevInput;
  return (prevValue) => {
    let input;
    if (isArray) {
      input = Array(deps.length);
      for (let i = 0; i < deps.length; i++) input[i] = deps[i]();
    } else input = deps();
    const result = untrack(() => fn(input, prevInput, prevValue));
    prevInput = input;
    return result;
  };
}
function onMount(fn) {
  createEffect(() => untrack(fn));
}
function onCleanup(fn) {
  if (Owner === null) ;
  else if (Owner.cleanups === null) Owner.cleanups = [fn];
  else Owner.cleanups.push(fn);
  return fn;
}
function getListener() {
  return Listener;
}
function getOwner() {
  return Owner;
}
function runWithOwner(o, fn) {
  const prev = Owner;
  const prevListener = Listener;
  Owner = o;
  Listener = null;
  try {
    return runUpdates(fn, true);
  } catch (err) {
    handleError(err);
  } finally {
    Owner = prev;
    Listener = prevListener;
  }
}
const [transPending, setTransPending] = /* @__PURE__ */ createSignal(false);
function resumeEffects(e) {
  Effects.push.apply(Effects, e);
  e.length = 0;
}
function createContext(defaultValue, options2) {
  const id = Symbol("context");
  return {
    id,
    Provider: createProvider(id),
    defaultValue
  };
}
function useContext(context) {
  let value;
  return Owner && Owner.context && (value = Owner.context[context.id]) !== void 0 ? value : context.defaultValue;
}
function children(fn) {
  const children2 = createMemo(fn);
  const memo2 = createMemo(() => resolveChildren(children2()));
  memo2.toArray = () => {
    const c = memo2();
    return Array.isArray(c) ? c : c != null ? [c] : [];
  };
  return memo2;
}
let SuspenseContext;
function getSuspenseContext() {
  return SuspenseContext || (SuspenseContext = createContext());
}
function repairObserverSlots(source) {
  source.observerSlots = source.observers.map((observer, slot) => {
    const sources = observer.sources;
    if (!sources) return -1;
    for (let i = sources.length - 1; i >= 0; i--) {
      if (sources[i] === source && observer.sourceSlots && observer.sourceSlots[i] === slot) return i;
    }
    return sources.lastIndexOf(source);
  });
}
function readSignal() {
  if (this.sources && this.state) {
    if (this.state === STALE) updateComputation(this);
    else {
      const updates = Updates;
      Updates = null;
      runUpdates(() => lookUpstream(this), false);
      Updates = updates;
    }
  }
  if (Listener) {
    const observers = this.observers;
    if (!observers || observers[observers.length - 1] !== Listener) {
      const sSlot = observers ? observers.length : 0;
      if (!Listener.sources) {
        const sources = [this];
        const sourceSlots = [sSlot];
        Listener.sources = sources;
        Listener.sourceSlots = sourceSlots;
      } else {
        Listener.sources.push(this);
        Listener.sourceSlots.push(sSlot);
      }
      if (!observers) {
        const newObservers = [Listener];
        const newObserverSlots = [Listener.sources.length - 1];
        this.observers = newObservers;
        this.observerSlots = newObserverSlots;
      } else {
        if (!this.observerSlots || this.observerSlots.length !== observers.length) repairObserverSlots(this);
        observers.push(Listener);
        this.observerSlots.push(Listener.sources.length - 1);
      }
    }
  }
  return this.value;
}
function writeSignal(node, value, isComp) {
  let current = node.value;
  if (!node.comparator || !node.comparator(current, value)) {
    node.value = value;
    if (node.observers && node.observers.length) {
      runUpdates(() => {
        for (let i = 0; i < node.observers.length; i += 1) {
          const o = node.observers[i];
          const TransitionRunning = Transition && Transition.running;
          if (TransitionRunning && Transition.disposed.has(o)) ;
          if (TransitionRunning ? !o.tState : !o.state) {
            if (o.pure) Updates.push(o);
            else Effects.push(o);
            if (o.observers) markDownstream(o);
          }
          if (!TransitionRunning) o.state = STALE;
        }
        if (Updates.length > 1e6) {
          Updates = [];
          if (IS_DEV) ;
          throw new Error();
        }
      }, false);
    }
  }
  return value;
}
function updateComputation(node) {
  if (!node.fn) return;
  cleanNode(node, true);
  const time = ExecCount;
  runComputation(node, node.value, time);
}
function runComputation(node, value, time) {
  let nextValue;
  const owner = Owner, listener = Listener;
  Listener = Owner = node;
  try {
    nextValue = node.fn(value);
  } catch (err) {
    if (node.pure) {
      {
        node.state = STALE;
        node.owned && node.owned.forEach((n) => cleanNode(n));
        node.owned = null;
      }
    }
    node.updatedAt = time + 1;
    return handleError(err);
  } finally {
    Listener = listener;
    Owner = owner;
  }
  if (!node.updatedAt || node.updatedAt <= time) {
    if (node.updatedAt != null && "observers" in node) {
      writeSignal(node, nextValue);
    } else node.value = nextValue;
    node.updatedAt = time;
  }
}
function createComputation(fn, init, pure, state = STALE, options2) {
  const c = {
    fn,
    state,
    updatedAt: null,
    owned: null,
    sources: null,
    sourceSlots: null,
    cleanups: null,
    value: init,
    owner: Owner,
    context: Owner ? Owner.context : null,
    pure
  };
  if (Owner === null) ;
  else if (Owner !== UNOWNED) {
    {
      if (!Owner.owned) Owner.owned = [c];
      else Owner.owned.push(c);
    }
  }
  return c;
}
function runTop(node) {
  if (node.state === 0) return;
  if (node.state === PENDING) return lookUpstream(node);
  if (node.suspense && untrack(node.suspense.inFallback)) return node.suspense.effects.push(node);
  const ancestors = [node];
  while ((node = node.owner) && (!node.updatedAt || node.updatedAt < ExecCount)) {
    if (node.state) ancestors.push(node);
  }
  for (let i = ancestors.length - 1; i >= 0; i--) {
    node = ancestors[i];
    if (node.state === STALE) {
      updateComputation(node);
    } else if (node.state === PENDING) {
      const updates = Updates;
      Updates = null;
      runUpdates(() => lookUpstream(node, ancestors[0]), false);
      Updates = updates;
    }
  }
}
function runUpdates(fn, init) {
  if (Updates) return fn();
  let wait = false;
  if (!init) Updates = [];
  if (Effects) wait = true;
  else Effects = [];
  ExecCount++;
  try {
    const res = fn();
    completeUpdates(wait);
    return res;
  } catch (err) {
    if (!wait) Effects = null;
    Updates = null;
    handleError(err);
  }
}
function completeUpdates(wait) {
  if (Updates) {
    runQueue(Updates);
    Updates = null;
  }
  if (wait) return;
  const e = Effects;
  Effects = null;
  if (e.length) runUpdates(() => runEffects(e), false);
}
function runQueue(queue) {
  for (let i = 0; i < queue.length; i++) runTop(queue[i]);
}
function runUserEffects(queue) {
  let i, userLength = 0;
  for (i = 0; i < queue.length; i++) {
    const e = queue[i];
    if (!e.user) runTop(e);
    else queue[userLength++] = e;
  }
  if (sharedConfig.context) {
    if (sharedConfig.count) {
      sharedConfig.effects || (sharedConfig.effects = []);
      sharedConfig.effects.push(...queue.slice(0, userLength));
      return;
    }
    setHydrateContext();
  }
  if (sharedConfig.effects && (sharedConfig.done || !sharedConfig.count)) {
    queue = [...sharedConfig.effects, ...queue];
    userLength += sharedConfig.effects.length;
    delete sharedConfig.effects;
  }
  for (i = 0; i < userLength; i++) runTop(queue[i]);
}
function lookUpstream(node, ignore) {
  node.state = 0;
  for (let i = 0; i < node.sources.length; i += 1) {
    const source = node.sources[i];
    if (source.sources) {
      const state = source.state;
      if (state === STALE) {
        if (source !== ignore && (!source.updatedAt || source.updatedAt < ExecCount)) runTop(source);
      } else if (state === PENDING) lookUpstream(source, ignore);
    }
  }
}
function markDownstream(node) {
  for (let i = 0; i < node.observers.length; i += 1) {
    const o = node.observers[i];
    if (!o.state) {
      o.state = PENDING;
      if (o.pure) Updates.push(o);
      else Effects.push(o);
      o.observers && markDownstream(o);
    }
  }
}
function cleanNode(node, recompute) {
  let i;
  if (node.sources) {
    while (node.sources.length) {
      const source = node.sources.pop(), index = node.sourceSlots.pop(), obs = source.observers;
      if (obs && obs.length) {
        if (!source.observerSlots || source.observerSlots.length !== obs.length) repairObserverSlots(source);
        const n = obs.pop(), s = source.observerSlots.pop();
        if (index < obs.length) {
          n.sourceSlots[s] = index;
          obs[index] = n;
          source.observerSlots[index] = s;
        }
      }
      if (!recompute && (!obs || !obs.length) && Transition) ;
    }
  }
  if (node.tOwned) {
    for (i = node.tOwned.length - 1; i >= 0; i--) cleanNode(node.tOwned[i]);
    delete node.tOwned;
  }
  if (node.owned) {
    for (i = node.owned.length - 1; i >= 0; i--) cleanNode(node.owned[i]);
    node.owned = null;
  }
  if (node.cleanups) {
    for (i = node.cleanups.length - 1; i >= 0; i--) node.cleanups[i]();
    node.cleanups = null;
  }
  node.state = 0;
}
function castError(err) {
  if (err instanceof Error) return err;
  return new Error(typeof err === "string" ? err : "Unknown error", {
    cause: err
  });
}
function handleError(err, owner = Owner) {
  const error = castError(err);
  throw error;
}
function resolveChildren(children2) {
  if (typeof children2 === "function" && !children2.length) return resolveChildren(children2());
  if (Array.isArray(children2)) {
    const results = [];
    for (let i = 0; i < children2.length; i++) {
      const result = resolveChildren(children2[i]);
      if (Array.isArray(result)) {
        if (result.length < 32768) results.push.apply(results, result);
        else for (let j = 0; j < result.length; j++) results.push(result[j]);
      } else {
        results.push(result);
      }
    }
    return results;
  }
  return children2;
}
function createProvider(id, options2) {
  return function provider(props) {
    let res;
    createRenderEffect(() => res = untrack(() => {
      Owner.context = {
        ...Owner.context,
        [id]: props.value
      };
      return children(() => props.children);
    }), void 0);
    return res;
  };
}
const FALLBACK = Symbol("fallback");
function dispose(d) {
  for (let i = 0; i < d.length; i++) d[i]();
}
function mapArray(list, mapFn, options2 = {}) {
  let items = [], mapped = [], disposers = [], len = 0, indexes = mapFn.length > 1 ? [] : null;
  onCleanup(() => dispose(disposers));
  return () => {
    let newItems = list() || [], newLen = newItems.length, i, j;
    newItems[$TRACK];
    return untrack(() => {
      let newIndices, newIndicesNext, temp, tempdisposers, tempIndexes, start, end, newEnd, item;
      if (newLen === 0) {
        if (len !== 0) {
          dispose(disposers);
          disposers = [];
          items = [];
          mapped = [];
          len = 0;
          indexes && (indexes = []);
        }
        if (options2.fallback) {
          items = [FALLBACK];
          mapped[0] = createRoot((disposer) => {
            disposers[0] = disposer;
            return options2.fallback();
          });
          len = 1;
        }
      } else if (len === 0) {
        mapped = new Array(newLen);
        for (j = 0; j < newLen; j++) {
          items[j] = newItems[j];
          mapped[j] = createRoot(mapper);
        }
        len = newLen;
      } else {
        temp = new Array(newLen);
        tempdisposers = new Array(newLen);
        indexes && (tempIndexes = new Array(newLen));
        for (start = 0, end = Math.min(len, newLen); start < end && items[start] === newItems[start]; start++) ;
        for (end = len - 1, newEnd = newLen - 1; end >= start && newEnd >= start && items[end] === newItems[newEnd]; end--, newEnd--) {
          temp[newEnd] = mapped[end];
          tempdisposers[newEnd] = disposers[end];
          indexes && (tempIndexes[newEnd] = indexes[end]);
        }
        newIndices = /* @__PURE__ */ new Map();
        newIndicesNext = new Array(newEnd + 1);
        for (j = newEnd; j >= start; j--) {
          item = newItems[j];
          i = newIndices.get(item);
          newIndicesNext[j] = i === void 0 ? -1 : i;
          newIndices.set(item, j);
        }
        for (i = start; i <= end; i++) {
          item = items[i];
          j = newIndices.get(item);
          if (j !== void 0 && j !== -1) {
            temp[j] = mapped[i];
            tempdisposers[j] = disposers[i];
            indexes && (tempIndexes[j] = indexes[i]);
            j = newIndicesNext[j];
            newIndices.set(item, j);
          } else disposers[i]();
        }
        for (j = start; j < newLen; j++) {
          if (j in temp) {
            mapped[j] = temp[j];
            disposers[j] = tempdisposers[j];
            if (indexes) {
              indexes[j] = tempIndexes[j];
              indexes[j](j);
            }
          } else mapped[j] = createRoot(mapper);
        }
        mapped = mapped.slice(0, len = newLen);
        items = newItems.slice(0);
      }
      return mapped;
    });
    function mapper(disposer) {
      disposers[j] = disposer;
      if (indexes) {
        const [s, set] = createSignal(j);
        indexes[j] = set;
        return mapFn(newItems[j], s);
      }
      return mapFn(newItems[j]);
    }
  };
}
function createComponent(Comp, props) {
  return untrack(() => Comp(props || {}));
}
function trueFn() {
  return true;
}
const propTraps = {
  get(_, property, receiver) {
    if (property === $PROXY) return receiver;
    return _.get(property);
  },
  has(_, property) {
    if (property === $PROXY) return true;
    return _.has(property);
  },
  set: trueFn,
  deleteProperty: trueFn,
  getOwnPropertyDescriptor(_, property) {
    return {
      configurable: true,
      enumerable: true,
      get() {
        return _.get(property);
      },
      set: trueFn,
      deleteProperty: trueFn
    };
  },
  ownKeys(_) {
    return _.keys();
  }
};
function resolveSource(s) {
  return !(s = typeof s === "function" ? s() : s) ? {} : s;
}
function resolveSources() {
  for (let i = 0, length = this.length; i < length; ++i) {
    const v = this[i]();
    if (v !== void 0) return v;
  }
}
function mergeProps(...sources) {
  let proxy = false;
  for (let i = 0; i < sources.length; i++) {
    const s = sources[i];
    proxy = proxy || !!s && $PROXY in s;
    sources[i] = typeof s === "function" ? (proxy = true, createMemo(s)) : s;
  }
  if (SUPPORTS_PROXY && proxy) {
    return new Proxy({
      get(property) {
        for (let i = sources.length - 1; i >= 0; i--) {
          const v = resolveSource(sources[i])[property];
          if (v !== void 0) return v;
        }
      },
      has(property) {
        for (let i = sources.length - 1; i >= 0; i--) {
          if (property in resolveSource(sources[i])) return true;
        }
        return false;
      },
      keys() {
        const keys = [];
        for (let i = 0; i < sources.length; i++) keys.push(...Object.keys(resolveSource(sources[i])));
        return [...new Set(keys)];
      }
    }, propTraps);
  }
  const sourcesMap = {};
  const defined = /* @__PURE__ */ Object.create(null);
  for (let i = sources.length - 1; i >= 0; i--) {
    const source = sources[i];
    if (!source) continue;
    const sourceKeys = Object.getOwnPropertyNames(source);
    for (let i2 = sourceKeys.length - 1; i2 >= 0; i2--) {
      const key = sourceKeys[i2];
      if (key === "__proto__" || key === "constructor") continue;
      const desc = Object.getOwnPropertyDescriptor(source, key);
      if (!defined[key]) {
        defined[key] = desc.get ? {
          enumerable: true,
          configurable: true,
          get: resolveSources.bind(sourcesMap[key] = [desc.get.bind(source)])
        } : desc.value !== void 0 ? desc : void 0;
      } else {
        const sources2 = sourcesMap[key];
        if (sources2) {
          if (desc.get) sources2.push(desc.get.bind(source));
          else if (desc.value !== void 0) sources2.push(() => desc.value);
        }
      }
    }
  }
  const target = {};
  const definedKeys = Object.keys(defined);
  for (let i = definedKeys.length - 1; i >= 0; i--) {
    const key = definedKeys[i], desc = defined[key];
    if (desc && desc.get) Object.defineProperty(target, key, desc);
    else target[key] = desc ? desc.value : void 0;
  }
  return target;
}
function splitProps(props, ...keys) {
  const len = keys.length;
  if (SUPPORTS_PROXY && $PROXY in props) {
    const blocked = len > 1 ? keys.flat() : keys[0];
    const claimed = /* @__PURE__ */ new Set();
    const res = keys.map((k) => {
      const owned = k.filter((property) => !claimed.has(property) && (claimed.add(property), true));
      return new Proxy({
        get(property) {
          return owned.includes(property) ? props[property] : void 0;
        },
        has(property) {
          return owned.includes(property) && property in props;
        },
        keys() {
          return owned.filter((property) => property in props);
        }
      }, propTraps);
    });
    res.push(new Proxy({
      get(property) {
        return blocked.includes(property) ? void 0 : props[property];
      },
      has(property) {
        return blocked.includes(property) ? false : property in props;
      },
      keys() {
        return Object.keys(props).filter((k) => !blocked.includes(k));
      }
    }, propTraps));
    return res;
  }
  const objects = [];
  for (let i = 0; i <= len; i++) {
    objects[i] = {};
  }
  for (const propName of Object.getOwnPropertyNames(props)) {
    let keyIndex = len;
    for (let i = 0; i < keys.length; i++) {
      if (keys[i].includes(propName)) {
        keyIndex = i;
        break;
      }
    }
    const desc = Object.getOwnPropertyDescriptor(props, propName);
    const isDefaultDesc = !desc.get && !desc.set && desc.enumerable && desc.writable && desc.configurable;
    isDefaultDesc ? objects[keyIndex][propName] = desc.value : Object.defineProperty(objects[keyIndex], propName, desc);
  }
  return objects;
}
const narrowedError = (name) => `Stale read from <${name}>.`;
function For(props) {
  const fallback = "fallback" in props && {
    fallback: () => props.fallback
  };
  return createMemo(mapArray(() => props.each, props.children, fallback || void 0));
}
function Show(props) {
  const keyed = props.keyed;
  const conditionValue = createMemo(() => props.when, void 0, void 0);
  const condition = keyed ? conditionValue : createMemo(conditionValue, void 0, {
    equals: (a, b) => !a === !b
  });
  return createMemo(() => {
    const c = condition();
    if (c) {
      const child = props.children;
      const fn = typeof child === "function" && child.length > 0;
      return fn ? untrack(() => child(keyed ? c : () => {
        if (!untrack(condition)) throw narrowedError("Show");
        return conditionValue();
      })) : child;
    }
    return props.fallback;
  }, void 0, void 0);
}
function Switch(props) {
  const chs = children(() => props.children);
  const switchFunc = createMemo(() => {
    const ch = chs();
    const mps = Array.isArray(ch) ? ch : [ch];
    let func = () => void 0;
    for (let i = 0; i < mps.length; i++) {
      const index = i;
      const mp = mps[i];
      const prevFunc = func;
      const conditionValue = createMemo(() => prevFunc() ? void 0 : mp.when, void 0, void 0);
      const condition = mp.keyed ? conditionValue : createMemo(conditionValue, void 0, {
        equals: (a, b) => !a === !b
      });
      func = () => prevFunc() || (condition() ? [index, conditionValue, mp] : void 0);
    }
    return func;
  });
  return createMemo(() => {
    const sel = switchFunc()();
    if (!sel) return props.fallback;
    const [index, conditionValue, mp] = sel;
    const child = mp.children;
    const fn = typeof child === "function" && child.length > 0;
    return fn ? untrack(() => child(mp.keyed ? conditionValue() : () => {
      var _a;
      if (((_a = untrack(switchFunc)()) == null ? void 0 : _a[0]) !== index) throw narrowedError("Match");
      return conditionValue();
    })) : child;
  }, void 0, void 0);
}
function Match(props) {
  return props;
}
const SuspenseListContext = /* @__PURE__ */ createContext();
function Suspense(props) {
  let counter = 0, show, ctx, p, flicker, error;
  const [inFallback, setFallback] = createSignal(false), SuspenseContext2 = getSuspenseContext(), store = {
    increment: () => {
      if (++counter === 1) setFallback(true);
    },
    decrement: () => {
      if (--counter === 0) setFallback(false);
    },
    inFallback,
    effects: [],
    resolved: false
  }, owner = getOwner();
  if (sharedConfig.context && sharedConfig.load) {
    const key = sharedConfig.getContextId();
    let ref = sharedConfig.load(key);
    if (ref) {
      if (typeof ref !== "object" || ref.s !== 1) p = ref;
      else sharedConfig.gather(key);
    }
    if (p && p !== "$$f") {
      const [s, set] = createSignal(void 0, {
        equals: false
      });
      flicker = s;
      p.then(() => {
        if (sharedConfig.done) return set();
        sharedConfig.gather(key);
        setHydrateContext(ctx);
        set();
        setHydrateContext();
      }, (err) => {
        error = err;
        set();
      });
    }
  }
  const listContext = useContext(SuspenseListContext);
  if (listContext) show = listContext.register(store.inFallback);
  let dispose2;
  onCleanup(() => dispose2 && dispose2());
  return createComponent(SuspenseContext2.Provider, {
    value: store,
    get children() {
      return createMemo(() => {
        if (error) throw error;
        ctx = sharedConfig.context;
        if (flicker) {
          flicker();
          return flicker = void 0;
        }
        if (ctx && p === "$$f") setHydrateContext();
        const rendered = createMemo(() => props.children);
        return createMemo((prev) => {
          const inFallback2 = store.inFallback(), {
            showContent = true,
            showFallback = true
          } = show ? show() : {};
          if ((!inFallback2 || p && p !== "$$f") && showContent) {
            store.resolved = true;
            dispose2 && dispose2();
            dispose2 = ctx = p = void 0;
            resumeEffects(store.effects);
            return rendered();
          }
          if (!showFallback) return;
          if (dispose2) return prev;
          return createRoot((disposer) => {
            dispose2 = disposer;
            if (ctx) {
              setHydrateContext({
                id: ctx.id + "F",
                count: 0
              });
              ctx = void 0;
            }
            return props.fallback;
          }, owner);
        });
      });
    }
  });
}
const booleans = [
  "allowfullscreen",
  "async",
  "alpha",
  "autofocus",
  "autoplay",
  "checked",
  "controls",
  "default",
  "disabled",
  "formnovalidate",
  "hidden",
  "indeterminate",
  "inert",
  "ismap",
  "loop",
  "multiple",
  "muted",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "readonly",
  "required",
  "reversed",
  "seamless",
  "selected",
  "adauctionheaders",
  "browsingtopics",
  "credentialless",
  "defaultchecked",
  "defaultmuted",
  "defaultselected",
  "defer",
  "disablepictureinpicture",
  "disableremoteplayback",
  "preservespitch",
  "shadowrootclonable",
  "shadowrootcustomelementregistry",
  "shadowrootdelegatesfocus",
  "shadowrootserializable",
  "sharedstoragewritable"
];
const Properties = /* @__PURE__ */ new Set([
  "className",
  "value",
  "readOnly",
  "noValidate",
  "formNoValidate",
  "isMap",
  "noModule",
  "playsInline",
  "adAuctionHeaders",
  "allowFullscreen",
  "browsingTopics",
  "defaultChecked",
  "defaultMuted",
  "defaultSelected",
  "disablePictureInPicture",
  "disableRemotePlayback",
  "preservesPitch",
  "shadowRootClonable",
  "shadowRootCustomElementRegistry",
  "shadowRootDelegatesFocus",
  "shadowRootSerializable",
  "sharedStorageWritable",
  ...booleans
]);
const ChildProperties = /* @__PURE__ */ new Set(["innerHTML", "textContent", "innerText", "children"]);
const Aliases = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(null), {
  className: "class",
  htmlFor: "for"
});
const PropAliases = /* @__PURE__ */ Object.assign(/* @__PURE__ */ Object.create(null), {
  class: "className",
  novalidate: {
    $: "noValidate",
    FORM: 1
  },
  formnovalidate: {
    $: "formNoValidate",
    BUTTON: 1,
    INPUT: 1
  },
  ismap: {
    $: "isMap",
    IMG: 1
  },
  nomodule: {
    $: "noModule",
    SCRIPT: 1
  },
  playsinline: {
    $: "playsInline",
    VIDEO: 1
  },
  readonly: {
    $: "readOnly",
    INPUT: 1,
    TEXTAREA: 1
  },
  adauctionheaders: {
    $: "adAuctionHeaders",
    IFRAME: 1
  },
  allowfullscreen: {
    $: "allowFullscreen",
    IFRAME: 1
  },
  browsingtopics: {
    $: "browsingTopics",
    IMG: 1
  },
  defaultchecked: {
    $: "defaultChecked",
    INPUT: 1
  },
  defaultmuted: {
    $: "defaultMuted",
    AUDIO: 1,
    VIDEO: 1
  },
  defaultselected: {
    $: "defaultSelected",
    OPTION: 1
  },
  disablepictureinpicture: {
    $: "disablePictureInPicture",
    VIDEO: 1
  },
  disableremoteplayback: {
    $: "disableRemotePlayback",
    AUDIO: 1,
    VIDEO: 1
  },
  preservespitch: {
    $: "preservesPitch",
    AUDIO: 1,
    VIDEO: 1
  },
  shadowrootclonable: {
    $: "shadowRootClonable",
    TEMPLATE: 1
  },
  shadowrootdelegatesfocus: {
    $: "shadowRootDelegatesFocus",
    TEMPLATE: 1
  },
  shadowrootserializable: {
    $: "shadowRootSerializable",
    TEMPLATE: 1
  },
  sharedstoragewritable: {
    $: "sharedStorageWritable",
    IFRAME: 1,
    IMG: 1
  }
});
function getPropAlias(prop, tagName) {
  const a = PropAliases[prop];
  return typeof a === "object" ? a[tagName] ? a["$"] : void 0 : a;
}
const DelegatedEvents = /* @__PURE__ */ new Set(["beforeinput", "click", "dblclick", "contextmenu", "focusin", "focusout", "input", "keydown", "keyup", "mousedown", "mousemove", "mouseout", "mouseover", "mouseup", "pointerdown", "pointermove", "pointerout", "pointerover", "pointerup", "touchend", "touchmove", "touchstart"]);
const SVGElements = /* @__PURE__ */ new Set([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animate",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "circle",
  "clipPath",
  "color-profile",
  "cursor",
  "defs",
  "desc",
  "ellipse",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "filter",
  "font",
  "font-face",
  "font-face-format",
  "font-face-name",
  "font-face-src",
  "font-face-uri",
  "foreignObject",
  "g",
  "glyph",
  "glyphRef",
  "hkern",
  "image",
  "line",
  "linearGradient",
  "marker",
  "mask",
  "metadata",
  "missing-glyph",
  "mpath",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "radialGradient",
  "rect",
  "set",
  "stop",
  "svg",
  "switch",
  "symbol",
  "text",
  "textPath",
  "tref",
  "tspan",
  "use",
  "view",
  "vkern"
]);
const SVGNamespace = {
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace"
};
const memo = (fn) => createMemo(() => fn());
function reconcileArrays(parentNode, a, b) {
  let bLength = b.length, aEnd = a.length, bEnd = bLength, aStart = 0, bStart = 0, after = a[aEnd - 1].nextSibling, map = null;
  while (aStart < aEnd || bStart < bEnd) {
    if (a[aStart] === b[bStart]) {
      aStart++;
      bStart++;
      continue;
    }
    while (a[aEnd - 1] === b[bEnd - 1]) {
      aEnd--;
      bEnd--;
    }
    if (aEnd === aStart) {
      const node = bEnd < bLength ? bStart ? b[bStart - 1].nextSibling : b[bEnd - bStart] : after;
      while (bStart < bEnd) parentNode.insertBefore(b[bStart++], node);
    } else if (bEnd === bStart) {
      while (aStart < aEnd) {
        if (!map || !map.has(a[aStart])) a[aStart].remove();
        aStart++;
      }
    } else if (a[aStart] === b[bEnd - 1] && b[bStart] === a[aEnd - 1]) {
      const node = a[--aEnd].nextSibling;
      parentNode.insertBefore(b[bStart++], a[aStart++].nextSibling);
      parentNode.insertBefore(b[--bEnd], node);
      a[aEnd] = b[bEnd];
    } else {
      if (!map) {
        map = /* @__PURE__ */ new Map();
        let i = bStart;
        while (i < bEnd) map.set(b[i], i++);
      }
      const index = map.get(a[aStart]);
      if (index != null) {
        if (bStart < index && index < bEnd) {
          let i = aStart, sequence = 1, t;
          while (++i < aEnd && i < bEnd) {
            if ((t = map.get(a[i])) == null || t !== index + sequence) break;
            sequence++;
          }
          if (sequence > index - bStart) {
            const node = a[aStart];
            while (bStart < index) parentNode.insertBefore(b[bStart++], node);
          } else parentNode.replaceChild(b[bStart++], a[aStart++]);
        } else aStart++;
      } else a[aStart++].remove();
    }
  }
}
const $$EVENTS = "_$DX_DELEGATE";
function render(code, element, init, options2 = {}) {
  let disposer;
  createRoot((dispose2) => {
    disposer = dispose2;
    element === document ? code() : insert(element, code(), element.firstChild ? null : void 0, init);
  }, options2.owner);
  return () => {
    disposer();
    element.textContent = "";
  };
}
function template(html, isImportNode, isSVG, isMathML) {
  let node;
  const create = () => {
    const t = isMathML ? document.createElementNS("http://www.w3.org/1998/Math/MathML", "template") : document.createElement("template");
    t.innerHTML = html;
    return isSVG ? t.content.firstChild.firstChild : isMathML ? t.firstChild : t.content.firstChild;
  };
  const fn = isImportNode ? () => untrack(() => document.importNode(node || (node = create()), true)) : () => (node || (node = create())).cloneNode(true);
  fn.cloneNode = fn;
  return fn;
}
function delegateEvents(eventNames, document2 = window.document) {
  const e = document2[$$EVENTS] || (document2[$$EVENTS] = /* @__PURE__ */ new Set());
  for (let i = 0, l = eventNames.length; i < l; i++) {
    const name = eventNames[i];
    if (!e.has(name)) {
      e.add(name);
      document2.addEventListener(name, eventHandler);
    }
  }
}
function setAttribute(node, name, value) {
  if (isHydrating(node)) return;
  if (value == null) node.removeAttribute(name);
  else node.setAttribute(name, value);
}
function setAttributeNS(node, namespace, name, value) {
  if (isHydrating(node)) return;
  if (value == null) node.removeAttributeNS(namespace, name);
  else node.setAttributeNS(namespace, name, value);
}
function setBoolAttribute(node, name, value) {
  if (isHydrating(node)) return;
  value ? node.setAttribute(name, "") : node.removeAttribute(name);
}
function className(node, value) {
  if (isHydrating(node)) return;
  if (value == null) node.removeAttribute("class");
  else node.className = value;
}
function addEventListener(node, name, handler, delegate) {
  if (delegate) {
    if (Array.isArray(handler)) {
      node[`$$${name}`] = handler[0];
      node[`$$${name}Data`] = handler[1];
    } else node[`$$${name}`] = handler;
  } else if (Array.isArray(handler)) {
    const handlerFn = handler[0];
    node.addEventListener(name, handler[0] = (e) => handlerFn.call(node, handler[1], e));
  } else node.addEventListener(name, handler, typeof handler !== "function" && handler);
}
function classList(node, value, prev = {}) {
  const classKeys = Object.keys(value || {}), prevKeys = Object.keys(prev);
  let i, len;
  for (i = 0, len = prevKeys.length; i < len; i++) {
    const key = prevKeys[i];
    if (!key || key === "undefined" || value[key]) continue;
    toggleClassKey(node, key, false);
    delete prev[key];
  }
  for (i = 0, len = classKeys.length; i < len; i++) {
    const key = classKeys[i], classValue = !!value[key];
    if (!key || key === "undefined" || prev[key] === classValue || !classValue) continue;
    toggleClassKey(node, key, true);
    prev[key] = classValue;
  }
  return prev;
}
function style(node, value, prev) {
  if (!value) return prev ? setAttribute(node, "style") : value;
  const nodeStyle = node.style;
  if (typeof value === "string") return nodeStyle.cssText = value;
  typeof prev === "string" && (nodeStyle.cssText = prev = void 0);
  prev || (prev = {});
  value || (value = {});
  let v, s;
  for (s in prev) {
    value[s] == null && nodeStyle.removeProperty(s);
    delete prev[s];
  }
  for (s in value) {
    v = value[s];
    if (v !== prev[s]) {
      nodeStyle.setProperty(s, v);
      prev[s] = v;
    }
  }
  return prev;
}
function spread(node, props = {}, isSVG, skipChildren) {
  const prevProps = {};
  if (!skipChildren) {
    createRenderEffect(() => prevProps.children = insertExpression(node, props.children, prevProps.children));
  }
  createRenderEffect(() => typeof props.ref === "function" && use(props.ref, node));
  createRenderEffect(() => assign(node, props, isSVG, true, prevProps, true));
  return prevProps;
}
function use(fn, element, arg) {
  return untrack(() => fn(element, arg));
}
function insert(parent, accessor, marker, initial) {
  if (marker !== void 0 && !initial) initial = [];
  if (typeof accessor !== "function") return insertExpression(parent, accessor, initial, marker);
  createRenderEffect((current) => insertExpression(parent, accessor(), current, marker), initial);
}
function assign(node, props, isSVG, skipChildren, prevProps = {}, skipRef = false) {
  props || (props = {});
  for (const prop in prevProps) {
    if (!(prop in props)) {
      if (prop === "children") continue;
      prevProps[prop] = assignProp(node, prop, null, prevProps[prop], isSVG, skipRef, props);
    }
  }
  for (const prop in props) {
    if (prop === "children") {
      continue;
    }
    const value = props[prop];
    prevProps[prop] = assignProp(node, prop, value, prevProps[prop], isSVG, skipRef, props);
  }
}
function getNextElement(template2) {
  let node, key, hydrating = isHydrating();
  if (!hydrating || !(node = sharedConfig.registry.get(key = getHydrationKey()))) {
    return template2();
  }
  if (sharedConfig.completed) sharedConfig.completed.add(node);
  sharedConfig.registry.delete(key);
  return node;
}
function isHydrating(node) {
  return !!sharedConfig.context && !sharedConfig.done && (!node || node.isConnected);
}
function toPropertyName(name) {
  return name.toLowerCase().replace(/-([a-z])/g, (_, w) => w.toUpperCase());
}
function toggleClassKey(node, key, value) {
  const classNames = key.trim().split(/\s+/);
  for (let i = 0, nameLen = classNames.length; i < nameLen; i++) node.classList.toggle(classNames[i], value);
}
function assignProp(node, prop, value, prev, isSVG, skipRef, props) {
  let isCE, isProp, isChildProp, propAlias, forceProp;
  if (prop === "style") return style(node, value, prev);
  if (prop === "classList") return classList(node, value, prev);
  if (value === prev) return prev;
  if (prop === "ref") {
    if (!skipRef) value(node);
  } else if (prop.slice(0, 3) === "on:") {
    const e = prop.slice(3);
    prev && node.removeEventListener(e, prev, typeof prev !== "function" && prev);
    value && node.addEventListener(e, value, typeof value !== "function" && value);
  } else if (prop.slice(0, 10) === "oncapture:") {
    const e = prop.slice(10);
    prev && node.removeEventListener(e, prev, true);
    value && node.addEventListener(e, value, true);
  } else if (prop.slice(0, 2) === "on") {
    const name = prop.slice(2).toLowerCase();
    const delegate = DelegatedEvents.has(name);
    if (!delegate && prev) {
      const h = Array.isArray(prev) ? prev[0] : prev;
      node.removeEventListener(name, h);
    }
    if (delegate || value) {
      addEventListener(node, name, value, delegate);
      delegate && delegateEvents([name]);
    }
  } else if (prop.slice(0, 5) === "attr:") {
    setAttribute(node, prop.slice(5), value);
  } else if (prop.slice(0, 5) === "bool:") {
    setBoolAttribute(node, prop.slice(5), value);
  } else if ((forceProp = prop.slice(0, 5) === "prop:") || (isChildProp = ChildProperties.has(prop)) || !isSVG && ((propAlias = getPropAlias(prop, node.tagName)) || (isProp = Properties.has(prop))) || (isCE = node.nodeName.includes("-") || "is" in props)) {
    if (forceProp) {
      prop = prop.slice(5);
      isProp = true;
    } else if (isHydrating(node)) return value;
    if (prop === "class" || prop === "className") className(node, value);
    else if (isCE && !isProp && !isChildProp) node[toPropertyName(prop)] = value;
    else if ((prop === "value" || prop === "defaultValue") && (node.nodeName === "INPUT" || node.nodeName === "TEXTAREA"))
      node[propAlias || prop] = value ?? "";
    else node[propAlias || prop] = value;
  } else {
    const ns = isSVG && prop.indexOf(":") > -1 && SVGNamespace[prop.split(":")[0]];
    if (ns) setAttributeNS(node, ns, prop, value);
    else setAttribute(node, Aliases[prop] || prop, value);
  }
  return value;
}
function eventHandler(e) {
  if (sharedConfig.registry && sharedConfig.events) {
    if (sharedConfig.events.find(([el, ev]) => ev === e)) return;
  }
  let node = e.target;
  const key = `$$${e.type}`;
  const oriTarget = e.target;
  const oriCurrentTarget = e.currentTarget;
  const retarget = (value) => Object.defineProperty(e, "target", {
    configurable: true,
    value
  });
  const handleNode = () => {
    const handler = node[key];
    if (handler && !node.disabled) {
      const data = node[`${key}Data`];
      data !== void 0 ? handler.call(node, data, e) : handler.call(node, e);
      if (e.cancelBubble) return;
    }
    node.host && typeof node.host !== "string" && !node.host._$host && node.contains(e.target) && retarget(node.host);
    return true;
  };
  const walkUpTree = () => {
    while (handleNode() && (node = node._$host || node.parentNode || node.host)) ;
  };
  Object.defineProperty(e, "currentTarget", {
    configurable: true,
    get() {
      return node || document;
    }
  });
  if (sharedConfig.registry && !sharedConfig.done) sharedConfig.done = _$HY.done = true;
  try {
    if (e.composedPath) {
      const path = e.composedPath();
      retarget(path[0]);
      for (let i = 0; i < path.length - 2; i++) {
        node = path[i];
        if (!handleNode()) break;
        if (node._$host) {
          node = node._$host;
          walkUpTree();
          break;
        }
        if (node.parentNode === oriCurrentTarget) {
          break;
        }
      }
    } else walkUpTree();
    retarget(oriTarget);
  } finally {
    e = node = null;
  }
}
function insertExpression(parent, value, current, marker, unwrapArray) {
  const hydrating = isHydrating(parent);
  if (hydrating) {
    !current && (current = [...parent.childNodes]);
    let cleaned = [];
    for (let i = 0; i < current.length; i++) {
      const node = current[i];
      if (node.nodeType === 8 && node.data.slice(0, 2) === "!$") node.remove();
      else cleaned.push(node);
    }
    current = cleaned;
  }
  while (typeof current === "function") current = current();
  if (value === current) return current;
  const t = typeof value, multi = marker !== void 0;
  parent = multi && current[0] && current[0].parentNode || parent;
  if (t === "string" || t === "number") {
    if (hydrating) return current;
    if (t === "number") {
      value = value.toString();
      if (value === current) return current;
    }
    if (multi) {
      let node = current[0];
      if (node && node.nodeType === 3) {
        node.data !== value && (node.data = value);
      } else node = document.createTextNode(value);
      current = cleanChildren(parent, current, marker, node);
    } else {
      if (current !== "" && typeof current === "string") {
        current = parent.firstChild.data = value;
      } else current = parent.textContent = value;
    }
  } else if (value == null || t === "boolean") {
    if (hydrating) return current;
    current = cleanChildren(parent, current, marker);
  } else if (t === "function") {
    createRenderEffect(() => {
      let v = value();
      while (typeof v === "function") v = v();
      current = insertExpression(parent, v, current, marker);
    });
    return () => current;
  } else if (Array.isArray(value)) {
    const array = [];
    const currentArray = current && Array.isArray(current);
    if (normalizeIncomingArray(array, value, current, unwrapArray)) {
      createRenderEffect(() => current = insertExpression(parent, array, current, marker, true));
      return () => current;
    }
    if (hydrating) {
      if (!array.length) return current;
      if (marker === void 0) return current = [...parent.childNodes];
      let node = array[0];
      if (node.parentNode !== parent) return current;
      const nodes = [node];
      while ((node = node.nextSibling) !== marker) nodes.push(node);
      return current = nodes;
    }
    if (array.length === 0) {
      current = cleanChildren(parent, current, marker);
      if (multi) return current;
    } else if (currentArray) {
      if (current.length === 0) {
        appendNodes(parent, array, marker);
      } else reconcileArrays(parent, current, array);
    } else {
      current && cleanChildren(parent);
      appendNodes(parent, array);
    }
    current = array;
  } else if (value.nodeType) {
    if (hydrating && value.parentNode) return current = multi ? [value] : value;
    if (Array.isArray(current)) {
      if (multi) return current = cleanChildren(parent, current, marker, value);
      cleanChildren(parent, current, null, value);
    } else if (current == null || current === "" || !parent.firstChild) {
      parent.appendChild(value);
    } else parent.replaceChild(value, parent.firstChild);
    current = value;
  } else ;
  return current;
}
function normalizeIncomingArray(normalized, array, current, unwrap2) {
  let dynamic = false;
  for (let i = 0, len = array.length; i < len; i++) {
    let item = array[i], prev = current && current[normalized.length], t;
    if (item == null || item === true || item === false) ;
    else if ((t = typeof item) === "object" && item.nodeType) {
      normalized.push(item);
    } else if (Array.isArray(item)) {
      dynamic = normalizeIncomingArray(normalized, item, prev) || dynamic;
    } else if (t === "function") {
      if (unwrap2) {
        while (typeof item === "function") item = item();
        dynamic = normalizeIncomingArray(normalized, Array.isArray(item) ? item : [item], Array.isArray(prev) ? prev : [prev]) || dynamic;
      } else {
        normalized.push(item);
        dynamic = true;
      }
    } else {
      const value = String(item);
      if (prev && prev.nodeType === 3 && prev.data === value) normalized.push(prev);
      else normalized.push(document.createTextNode(value));
    }
  }
  return dynamic;
}
function appendNodes(parent, array, marker = null) {
  for (let i = 0, len = array.length; i < len; i++) parent.insertBefore(array[i], marker);
}
function cleanChildren(parent, current, marker, replacement) {
  if (marker === void 0) return parent.textContent = "";
  const node = replacement || document.createTextNode("");
  if (current.length) {
    let inserted = false;
    for (let i = current.length - 1; i >= 0; i--) {
      const el = current[i];
      if (node !== el) {
        const isParent = el.parentNode === parent;
        if (!inserted && !i) isParent ? parent.replaceChild(node, el) : parent.insertBefore(node, marker);
        else isParent && el.remove();
      } else inserted = true;
    }
  } else parent.insertBefore(node, marker);
  return [node];
}
function getHydrationKey() {
  return sharedConfig.getNextContextId();
}
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
function createElement(tagName, isSVG = false, is = void 0) {
  return isSVG ? document.createElementNS(SVG_NAMESPACE, tagName) : document.createElement(tagName, {
    is
  });
}
function Portal(props) {
  const {
    useShadow
  } = props, marker = document.createTextNode(""), mount = () => props.mount || document.body, owner = getOwner();
  let content;
  let hydrating = !!sharedConfig.context;
  createEffect(() => {
    if (hydrating) getOwner().user = hydrating = false;
    content || (content = runWithOwner(owner, () => createMemo(() => props.children)));
    const el = mount();
    if (el instanceof HTMLHeadElement) {
      const [clean, setClean] = createSignal(false);
      const cleanup = () => setClean(true);
      createRoot((dispose2) => insert(el, () => !clean() ? content() : dispose2(), null));
      onCleanup(cleanup);
    } else {
      const container = createElement(props.isSVG ? "g" : "div", props.isSVG), renderRoot = useShadow && container.attachShadow ? container.attachShadow({
        mode: "open"
      }) : container;
      Object.defineProperty(container, "_$host", {
        get() {
          return marker.parentNode;
        },
        configurable: true
      });
      insert(renderRoot, content);
      el.appendChild(container);
      props.ref && props.ref(container);
      onCleanup(() => el.contains(container) && el.removeChild(container));
    }
  }, void 0, {
    render: !hydrating
  });
  return marker;
}
function createDynamic(component, props) {
  const cached = createMemo(component);
  return createMemo(() => {
    const component2 = cached();
    switch (typeof component2) {
      case "function":
        return untrack(() => component2(props));
      case "string":
        const isSvg = SVGElements.has(component2);
        const el = sharedConfig.context ? getNextElement() : createElement(component2, isSvg, untrack(() => props.is));
        spread(el, props, isSvg);
        return el;
    }
  });
}
function Dynamic(props) {
  const [, others] = splitProps(props, ["component"]);
  return createDynamic(() => props.component, others);
}
const $RAW = Symbol("store-raw"), $NODE = Symbol("store-node"), $HAS = Symbol("store-has"), $SELF = Symbol("store-self");
function wrap$1(value) {
  let p = value[$PROXY];
  if (!p) {
    Object.defineProperty(value, $PROXY, {
      value: p = new Proxy(value, proxyTraps$1)
    });
    if (!Array.isArray(value)) {
      const keys = Object.keys(value), desc = Object.getOwnPropertyDescriptors(value), proto = Object.getPrototypeOf(value);
      const isClass = proto !== null && value !== null && typeof value === "object" && !Array.isArray(value) && proto !== Object.prototype;
      if (isClass) {
        const descriptors = Object.getOwnPropertyDescriptors(proto);
        keys.push(...Object.keys(descriptors));
        Object.assign(desc, descriptors);
      }
      for (let i = 0, l = keys.length; i < l; i++) {
        const prop = keys[i];
        if (isClass && prop === "constructor") continue;
        if (desc[prop].get) {
          Object.defineProperty(value, prop, {
            configurable: true,
            enumerable: desc[prop].enumerable,
            get: desc[prop].get.bind(p)
          });
        }
      }
    }
  }
  return p;
}
function isWrappable(obj) {
  let proto;
  return obj != null && typeof obj === "object" && (obj[$PROXY] || !(proto = Object.getPrototypeOf(obj)) || proto === Object.prototype || Array.isArray(obj));
}
function unwrap(item, set = /* @__PURE__ */ new Set()) {
  let result, unwrapped, v, prop;
  if (result = item != null && item[$RAW]) return result;
  if (!isWrappable(item) || set.has(item)) return item;
  if (Array.isArray(item)) {
    if (Object.isFrozen(item)) item = item.slice(0);
    else set.add(item);
    for (let i = 0, l = item.length; i < l; i++) {
      v = item[i];
      if ((unwrapped = unwrap(v, set)) !== v) item[i] = unwrapped;
    }
  } else {
    if (Object.isFrozen(item)) item = Object.assign({}, item);
    else set.add(item);
    const keys = Object.keys(item), desc = Object.getOwnPropertyDescriptors(item);
    for (let i = 0, l = keys.length; i < l; i++) {
      prop = keys[i];
      if (desc[prop].get) continue;
      v = item[prop];
      if ((unwrapped = unwrap(v, set)) !== v) item[prop] = unwrapped;
    }
  }
  return item;
}
function getNodes(target, symbol) {
  let nodes = target[symbol];
  if (!nodes) Object.defineProperty(target, symbol, {
    value: nodes = /* @__PURE__ */ Object.create(null)
  });
  return nodes;
}
function getNode(nodes, property, value) {
  if (nodes[property]) return nodes[property];
  const [s, set] = createSignal(value, {
    equals: false,
    internal: true
  });
  s.$ = set;
  return nodes[property] = s;
}
function proxyDescriptor$1(target, property) {
  const desc = Reflect.getOwnPropertyDescriptor(target, property);
  if (!desc || desc.get || !desc.configurable || property === $PROXY || property === $NODE) return desc;
  delete desc.value;
  delete desc.writable;
  desc.get = () => target[$PROXY][property];
  return desc;
}
function trackSelf(target) {
  getListener() && getNode(getNodes(target, $NODE), $SELF)();
}
function ownKeys(target) {
  trackSelf(target);
  return Reflect.ownKeys(target);
}
const proxyTraps$1 = {
  get(target, property, receiver) {
    if (property === $RAW) return target;
    if (property === $PROXY) return receiver;
    if (property === $TRACK) {
      trackSelf(target);
      return receiver;
    }
    const nodes = getNodes(target, $NODE);
    const tracked = nodes[property];
    let value = tracked ? tracked() : target[property];
    if (property === $NODE || property === $HAS || property === "__proto__") return value;
    if (!tracked) {
      const desc = Object.getOwnPropertyDescriptor(target, property);
      if (getListener() && (typeof value !== "function" || Object.prototype.hasOwnProperty.call(target, property)) && !(desc && desc.get)) value = getNode(nodes, property, value)();
    }
    return isWrappable(value) ? wrap$1(value) : value;
  },
  has(target, property) {
    if (property === $RAW || property === $PROXY || property === $TRACK || property === $NODE || property === $HAS || property === "__proto__") return true;
    getListener() && getNode(getNodes(target, $HAS), property)();
    return property in target;
  },
  set() {
    return true;
  },
  deleteProperty() {
    return true;
  },
  ownKeys,
  getOwnPropertyDescriptor: proxyDescriptor$1
};
function setProperty(state, property, value, deleting = false) {
  if (property === "__proto__") {
    return;
  }
  if (!deleting && state[property] === value) return;
  const prev = state[property], len = state.length;
  if (value === void 0) {
    delete state[property];
    if (state[$HAS] && state[$HAS][property] && prev !== void 0) state[$HAS][property].$();
  } else {
    state[property] = value;
    if (state[$HAS] && state[$HAS][property] && prev === void 0) state[$HAS][property].$();
  }
  let nodes = getNodes(state, $NODE), node;
  if (node = getNode(nodes, property, prev)) node.$(() => value);
  if (Array.isArray(state) && state.length !== len) {
    for (let i = state.length; i < len; i++) (node = nodes[i]) && node.$();
    (node = getNode(nodes, "length", len)) && node.$(state.length);
  }
  (node = nodes[$SELF]) && node.$();
}
function mergeStoreNode(state, value) {
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (isUnsafeKey$1(key)) continue;
    setProperty(state, key, value[key]);
  }
}
function isUnsafeKey$1(property) {
  return property === "__proto__" || property === "constructor" || property === "prototype";
}
function updateArray(current, next) {
  if (typeof next === "function") next = next(current);
  next = unwrap(next);
  if (Array.isArray(next)) {
    if (current === next) return;
    let i = 0, len = next.length;
    for (; i < len; i++) {
      const value = next[i];
      if (current[i] !== value) setProperty(current, i, value);
    }
    setProperty(current, "length", len);
  } else mergeStoreNode(current, next);
}
function updatePath(current, path, traversed = []) {
  let part, prev = current;
  if (path.length > 1) {
    part = path.shift();
    const partType = typeof part, isArray = Array.isArray(current);
    if (partType === "string" && (part === "__proto__" || path.length > 1 && isUnsafeKey$1(part))) {
      return;
    }
    if (Array.isArray(part)) {
      for (let i = 0; i < part.length; i++) {
        updatePath(current, [part[i]].concat(path), traversed);
      }
      return;
    } else if (isArray && partType === "function") {
      for (let i = 0; i < current.length; i++) {
        if (part(current[i], i)) updatePath(current, [i].concat(path), traversed);
      }
      return;
    } else if (isArray && partType === "object") {
      const {
        from = 0,
        to = current.length - 1,
        by = 1
      } = part;
      for (let i = from; i <= to; i += by) {
        updatePath(current, [i].concat(path), traversed);
      }
      return;
    } else if (path.length > 1) {
      updatePath(current[part], path, [part].concat(traversed));
      return;
    }
    prev = current[part];
    traversed = [part].concat(traversed);
  }
  let value = path[0];
  if (typeof value === "function") {
    value = value(prev, traversed);
    if (value === prev) return;
  }
  if (part === void 0 && value == void 0) return;
  value = unwrap(value);
  if (part === void 0 || isWrappable(prev) && isWrappable(value) && !Array.isArray(value)) {
    mergeStoreNode(prev, value);
  } else setProperty(current, part, value);
}
function createStore(...[store, options2]) {
  const unwrappedStore = unwrap(store || {});
  const isArray = Array.isArray(unwrappedStore);
  const wrappedStore = wrap$1(unwrappedStore);
  function setStore(...args) {
    batch(() => {
      isArray && args.length === 1 ? updateArray(unwrappedStore, args[0]) : updatePath(unwrappedStore, args);
    });
  }
  return [wrappedStore, setStore];
}
const $ROOT = Symbol("store-root");
function isUnsafeKey(property) {
  return property === "__proto__" || property === "constructor" || property === "prototype";
}
function applyState(target, parent, property, merge, key) {
  if (isUnsafeKey(property)) return;
  const previous = parent[property];
  if (target === previous) return;
  const isArray = Array.isArray(target);
  if (property !== $ROOT && (!isWrappable(target) || !isWrappable(previous) || isArray !== Array.isArray(previous) || key && target[key] !== previous[key])) {
    setProperty(parent, property, target);
    return;
  }
  if (isArray) {
    if (target.length && previous.length && (!merge || key && target[0] && target[0][key] != null)) {
      let i, j, start, end, newEnd, item, newIndicesNext, keyVal;
      for (start = 0, end = Math.min(previous.length, target.length); start < end && (previous[start] === target[start] || key && previous[start] && target[start] && previous[start][key] && previous[start][key] === target[start][key]); start++) {
        applyState(target[start], previous, start, merge, key);
      }
      const temp = new Array(target.length), newIndices = /* @__PURE__ */ new Map();
      for (end = previous.length - 1, newEnd = target.length - 1; end >= start && newEnd >= start && (previous[end] === target[newEnd] || key && previous[end] && target[newEnd] && previous[end][key] && previous[end][key] === target[newEnd][key]); end--, newEnd--) {
        temp[newEnd] = previous[end];
      }
      if (start > newEnd || start > end) {
        for (j = start; j <= newEnd; j++) setProperty(previous, j, target[j]);
        for (; j < target.length; j++) {
          setProperty(previous, j, temp[j]);
          applyState(target[j], previous, j, merge, key);
        }
        if (previous.length !== target.length) setProperty(previous, "length", target.length);
        return;
      }
      newIndicesNext = new Array(newEnd + 1);
      for (j = newEnd; j >= start; j--) {
        item = target[j];
        keyVal = key && item ? item[key] : item;
        i = newIndices.get(keyVal);
        newIndicesNext[j] = i === void 0 ? -1 : i;
        newIndices.set(keyVal, j);
      }
      for (i = start; i <= end; i++) {
        item = previous[i];
        keyVal = key && item ? item[key] : item;
        j = newIndices.get(keyVal);
        if (j !== void 0 && j !== -1) {
          temp[j] = previous[i];
          j = newIndicesNext[j];
          newIndices.set(keyVal, j);
        }
      }
      for (j = start; j < target.length; j++) {
        if (j in temp) {
          setProperty(previous, j, temp[j]);
          applyState(target[j], previous, j, merge, key);
        } else setProperty(previous, j, target[j]);
      }
    } else {
      for (let i = 0, len = target.length; i < len; i++) {
        applyState(target[i], previous, i, merge, key);
      }
    }
    if (previous.length !== target.length) setProperty(previous, "length", target.length);
    return;
  }
  const targetKeys = Object.keys(target);
  for (let i = 0, len = targetKeys.length; i < len; i++) {
    if (isUnsafeKey(targetKeys[i])) continue;
    applyState(target[targetKeys[i]], previous, targetKeys[i], merge, key);
  }
  const previousKeys = Object.keys(previous);
  for (let i = 0, len = previousKeys.length; i < len; i++) {
    if (target[previousKeys[i]] === void 0) setProperty(previous, previousKeys[i], void 0);
  }
}
function reconcile(value, options2 = {}) {
  const {
    merge,
    key = "id"
  } = options2, v = unwrap(value);
  return (state) => {
    if (!isWrappable(state) || !isWrappable(v)) return v;
    const res = applyState(v, {
      [$ROOT]: state
    }, $ROOT, merge, key);
    return res === void 0 ? state : res;
  };
}
const producers = /* @__PURE__ */ new WeakMap();
const setterTraps = {
  get(target, property) {
    if (property === $RAW) return target;
    const value = target[property];
    if (property === $PROXY || property === $TRACK || property === $NODE || property === $HAS || property === "__proto__") return value;
    let proxy;
    return isWrappable(value) ? producers.get(value) || (producers.set(value, proxy = new Proxy(value, setterTraps)), proxy) : value;
  },
  set(target, property, value) {
    setProperty(target, property, unwrap(value));
    return true;
  },
  deleteProperty(target, property) {
    setProperty(target, property, void 0, true);
    return true;
  }
};
function produce(fn) {
  return (state) => {
    if (isWrappable(state)) {
      let proxy;
      if (!(proxy = producers.get(state))) {
        producers.set(state, proxy = new Proxy(state, setterTraps));
      }
      fn(proxy);
    }
    return state;
  };
}
const _Logger = class _Logger {
  constructor(prefix) {
    __publicField(this, "prefix");
    this.prefix = prefix;
  }
  static create(prefix) {
    return new _Logger(prefix);
  }
  static setDevMode(enabled) {
    this.devMode = enabled;
  }
  static isDevMode() {
    return this.devMode;
  }
  static addListener(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  static dispatch(level, tag, args) {
    if (this.listeners.size === 0) return;
    const now = /* @__PURE__ */ new Date();
    const timeStr = now.toTimeString().split(" ")[0] + "." + String(now.getMilliseconds()).padStart(3, "0");
    const message = args.map((a) => {
      if (a instanceof Error) return `${a.message}
${a.stack || ""}`;
      if (typeof a === "object" && a !== null) {
        try {
          return JSON.stringify(a);
        } catch {
          return String(a);
        }
      }
      return String(a);
    }).join(" ");
    const entry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: now.getTime(),
      timeStr,
      level,
      tag,
      message
    };
    for (const listener of this.listeners) {
      try {
        listener(entry);
      } catch {
      }
    }
  }
  debug(...args) {
    if (_Logger.devMode) {
      console.debug(`%c[EFI:${this.prefix}]`, "color: #9c27b0; font-weight: bold;", ...args);
      _Logger.dispatch("debug", this.prefix, args);
    }
  }
  info(...args) {
    console.info(`%c[EFI:${this.prefix}]`, "color: #2196f3; font-weight: bold;", ...args);
    _Logger.dispatch("info", this.prefix, args);
  }
  warn(...args) {
    console.warn(`%c[EFI:${this.prefix}]`, "color: #ff9800; font-weight: bold;", ...args);
    _Logger.dispatch("warn", this.prefix, args);
  }
  error(...args) {
    console.error(`%c[EFI:${this.prefix}]`, "color: #f44336; font-weight: bold;", ...args);
    _Logger.dispatch("error", this.prefix, args);
  }
};
__publicField(_Logger, "devMode", false);
__publicField(_Logger, "listeners", /* @__PURE__ */ new Set());
let Logger = _Logger;
const log$E = Logger.create("Storage");
class Storage {
  static get version() {
    return this._version;
  }
  static set version(value) {
    this._version = value;
  }
  static get options() {
    return this._options;
  }
  static set options(value) {
    this._options = value;
  }
  static config(version, options2 = { prefix: "" }) {
    this._version = version;
    this._options = options2;
    log$E.info(`Configured v${version} with prefix: "${options2.prefix}"`);
  }
  static setCaching(enabled, timeout = 5e3) {
    this._cacheEnabled = enabled;
    this._cacheTimeout = timeout;
    if (!enabled) {
      this.clearCache();
    }
    log$E.debug(`Caching ${enabled ? "enabled" : "disabled"} (timeout: ${timeout}ms)`);
  }
  static clearCache() {
    this._cache.clear();
    this._cacheTimestamps.clear();
  }
  static isCacheValid(key) {
    if (!this._cacheEnabled) return false;
    const timestamp = this._cacheTimestamps.get(key);
    if (!timestamp) return false;
    return Date.now() - timestamp < this._cacheTimeout;
  }
  static setCache(key, value) {
    if (!this._cacheEnabled) return;
    this._cache.set(key, value);
    this._cacheTimestamps.set(key, Date.now());
  }
  static getCache(key) {
    if (!this._cacheEnabled) return null;
    if (!this.isCacheValid(key)) {
      this._cache.delete(key);
      this._cacheTimestamps.delete(key);
      return null;
    }
    return this._cache.get(key);
  }
  static _prefix(key) {
    return this._options.prefix + key;
  }
  static _unprefix(key) {
    return key.substring(this._options.prefix.length);
  }
  static _parse(value) {
    if (value === null || value === void 0) return value;
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  }
  static _stringify(value) {
    if (value === null || value === void 0) return String(value);
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value);
    } catch (error) {
      log$E.error("Failed to stringify value:", error);
      return String(value);
    }
  }
  static _isUndefined(value) {
    return value === void 0;
  }
  static _isType(value, type) {
    return (value == null ? void 0 : value.constructor) === type;
  }
  static async read(key, defaultValue) {
    try {
      const cached = this.getCache(key);
      if (cached !== null) {
        return cached;
      }
      const prefixedKey = this._prefix(key);
      const raw = await GM.getValue(prefixedKey, defaultValue);
      const parsed = this._parse(raw);
      this.setCache(key, parsed);
      return parsed;
    } catch (error) {
      log$E.error(`Failed to read key "${key}":`, error);
      return defaultValue;
    }
  }
  static write(key, value) {
    try {
      const prefixedKey = this._prefix(key);
      const stringified = this._stringify(value);
      GM.setValue(prefixedKey, stringified);
      this.setCache(key, value);
    } catch (error) {
      log$E.error(`Failed to write key "${key}":`, error);
      throw error;
    }
  }
  static delete(key) {
    try {
      const prefixedKey = this._prefix(key);
      GM.deleteValue(prefixedKey);
      this._cache.delete(key);
      this._cacheTimestamps.delete(key);
      return true;
    } catch (error) {
      log$E.error(`Failed to delete key "${key}":`, error);
      return false;
    }
  }
  static async readKeys() {
    try {
      const keys = await GM.listValues();
      return Array.isArray(keys) ? keys : [];
    } catch (error) {
      log$E.error("Failed to read keys:", error);
      return [];
    }
  }
  static async get(key, defaultValue) {
    return await this.read(key, defaultValue);
  }
  static async set(key, value) {
    try {
      const savedVal = await this.read(key);
      if (this._isUndefined(savedVal) || !savedVal) {
        return await this.add(key, value);
      } else {
        this.write(key, value);
        return true;
      }
    } catch (error) {
      log$E.error(`Failed to set key "${key}":`, error);
      return false;
    }
  }
  static async add(key, value) {
    try {
      const savedVal = await this.read(key, false);
      if (this._isUndefined(savedVal) || !savedVal) {
        this.write(key, value);
        return true;
      } else {
        if (Array.isArray(savedVal)) {
          const arr = savedVal;
          if (!arr.includes(value)) {
            arr.push(value);
            this.write(key, arr);
            return true;
          }
          return false;
        }
        if (this._isType(savedVal, Object) && this._isType(value, Object)) {
          const merged = Object.assign({}, savedVal, value);
          this.write(key, merged);
          return true;
        }
        return false;
      }
    } catch (error) {
      log$E.error(`Failed to add key "${key}":`, error);
      return false;
    }
  }
  static async remove(key, value) {
    try {
      if (this._isUndefined(value)) {
        return this.delete(key);
      }
      const savedVal = await this.read(key);
      if (this._isUndefined(savedVal) || !savedVal) {
        return true;
      }
      if (Array.isArray(savedVal)) {
        const index = savedVal.indexOf(value);
        if (index !== -1) {
          savedVal.splice(index, 1);
          this.write(key, savedVal);
          return true;
        }
        return false;
      }
      if (this._isType(savedVal, Object) && !Array.isArray(savedVal)) {
        const obj = savedVal;
        if (value in obj) {
          delete obj[value];
          this.write(key, obj);
          return true;
        }
      }
      return false;
    } catch (error) {
      log$E.error(`Failed to remove from key "${key}":`, error);
      return false;
    }
  }
  static async getAll() {
    try {
      const keys = await this._listKeys();
      const obj = {};
      for (const key of keys) {
        obj[key] = await this.read(key);
      }
      return obj;
    } catch (error) {
      log$E.error("Failed to get all:", error);
      return {};
    }
  }
  static async getKeys() {
    return await this._listKeys();
  }
  static getPrefix() {
    return this._options.prefix;
  }
  static async empty() {
    try {
      const keys = await this._listKeys();
      for (const key of keys) {
        this.delete(key);
      }
      this.clearCache();
      log$E.debug("All data cleared");
    } catch (error) {
      log$E.error("Failed to empty storage:", error);
    }
  }
  static async has(key) {
    try {
      const value = await this.get(key);
      return value !== null && value !== void 0;
    } catch (error) {
      log$E.error(`Failed to check key "${key}":`, error);
      return false;
    }
  }
  static async _listKeys(usePrefix = false) {
    try {
      const prefixed = await this.readKeys();
      if (usePrefix) {
        return prefixed;
      }
      return prefixed.filter((key) => key.startsWith(this._options.prefix)).map((key) => this._unprefix(key));
    } catch (error) {
      log$E.error("Failed to list keys:", error);
      return [];
    }
  }
}
__publicField(Storage, "_version", "1.0.0");
__publicField(Storage, "_options", { prefix: "" });
__publicField(Storage, "_cache", /* @__PURE__ */ new Map());
__publicField(Storage, "_cacheEnabled", true);
__publicField(Storage, "_cacheTimeout", 5e3);
__publicField(Storage, "_cacheTimestamps", /* @__PURE__ */ new Map());
var _tmpl$$O = /* @__PURE__ */ template(`<div class=sonner-loading-wrapper><div class=sonner-spinner>`), _tmpl$2$e = /* @__PURE__ */ template(`<div class=sonner-loading-bar>`), _tmpl$3$d = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 20 20"fill=currentColor height=20 width=20><path fill-rule=evenodd d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"clip-rule=evenodd>`), _tmpl$4$b = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=currentColor height=20 width=20><path fill-rule=evenodd d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"clip-rule=evenodd>`), _tmpl$5$a = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 20 20"fill=currentColor height=20 width=20><path fill-rule=evenodd d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"clip-rule=evenodd>`), _tmpl$6$a = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 20 20"fill=currentColor height=20 width=20><path fill-rule=evenodd d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"clip-rule=evenodd>`), _tmpl$7$a = /* @__PURE__ */ template(`<div class=sonner-loader>`), _tmpl$8$8 = /* @__PURE__ */ template(`<button aria-label="Close toast"data-close-button><svg xmlns=http://www.w3.org/2000/svg width=12 height=12 viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round><line x1=18 y1=6 x2=6 y2=18></line><line x1=6 y1=6 x2=18 y2=18>`), _tmpl$9$6 = /* @__PURE__ */ template(`<li aria-atomic=true role=status tabindex=0 data-sonner-toast>`), _tmpl$10$5 = /* @__PURE__ */ template(`<div data-icon>`), _tmpl$11$5 = /* @__PURE__ */ template(`<div data-description>`), _tmpl$12$4 = /* @__PURE__ */ template(`<div data-content><div data-title>`), _tmpl$13$2 = /* @__PURE__ */ template(`<button data-button data-cancel>`), _tmpl$14$2 = /* @__PURE__ */ template(`<button data-button>`), _tmpl$15$2 = /* @__PURE__ */ template(`<section tabindex=-1>`), _tmpl$16$1 = /* @__PURE__ */ template(`<ol tabindex=-1 data-sonner-toaster>`);
function styleInject(css, {
  insertAt
} = {}) {
  if (typeof document === "undefined") return;
  const head = document.head || document.getElementsByTagName("head")[0];
  const style2 = document.createElement("style");
  style2.type = "text/css";
  if (insertAt === "top") {
    if (head.firstChild) {
      head.insertBefore(style2, head.firstChild);
    } else {
      head.appendChild(style2);
    }
  } else {
    head.appendChild(style2);
  }
  if (style2.styleSheet) {
    style2.styleSheet.cssText = css;
  } else {
    style2.appendChild(document.createTextNode(css));
  }
}
styleInject(':where(html[dir=ltr]),\n:where([data-sonner-toaster][dir=ltr]) {\n  --toast-icon-margin-start: -3px;\n  --toast-icon-margin-end: 4px;\n  --toast-svg-margin-start: -1px;\n  --toast-svg-margin-end: 0px;\n  --toast-button-margin-start: auto;\n  --toast-button-margin-end: 0;\n  --toast-close-button-start: 0;\n  --toast-close-button-end: unset;\n  --toast-close-button-transform: translate(-35%, -35%);\n}\n:where(html[dir=rtl]),\n:where([data-sonner-toaster][dir=rtl]) {\n  --toast-icon-margin-start: 4px;\n  --toast-icon-margin-end: -3px;\n  --toast-svg-margin-start: 0px;\n  --toast-svg-margin-end: -1px;\n  --toast-button-margin-start: 0;\n  --toast-button-margin-end: auto;\n  --toast-close-button-start: unset;\n  --toast-close-button-end: 0;\n  --toast-close-button-transform: translate(35%, -35%);\n}\n:where([data-sonner-toaster]) {\n  position: fixed;\n  width: var(--width);\n  font-family:\n    ui-sans-serif,\n    system-ui,\n    -apple-system,\n    BlinkMacSystemFont,\n    Segoe UI,\n    Roboto,\n    Helvetica Neue,\n    Arial,\n    Noto Sans,\n    sans-serif,\n    Apple Color Emoji,\n    Segoe UI Emoji,\n    Segoe UI Symbol,\n    Noto Color Emoji;\n  --gray1: hsl(0, 0%, 99%);\n  --gray2: hsl(0, 0%, 97.3%);\n  --gray3: hsl(0, 0%, 95.1%);\n  --gray4: hsl(0, 0%, 93%);\n  --gray5: hsl(0, 0%, 90.9%);\n  --gray6: hsl(0, 0%, 88.7%);\n  --gray7: hsl(0, 0%, 85.8%);\n  --gray8: hsl(0, 0%, 78%);\n  --gray9: hsl(0, 0%, 56.1%);\n  --gray10: hsl(0, 0%, 52.3%);\n  --gray11: hsl(0, 0%, 43.5%);\n  --gray12: hsl(0, 0%, 9%);\n  --border-radius: 8px;\n  box-sizing: border-box;\n  padding: 0;\n  margin: 0;\n  list-style: none;\n  outline: none;\n  z-index: 999999999;\n}\n:where([data-sonner-toaster][data-x-position=right]) {\n  right: max(var(--offset), env(safe-area-inset-right));\n}\n:where([data-sonner-toaster][data-x-position=left]) {\n  left: max(var(--offset), env(safe-area-inset-left));\n}\n:where([data-sonner-toaster][data-x-position=center]) {\n  left: 50%;\n  transform: translateX(-50%);\n}\n:where([data-sonner-toaster][data-y-position=top]) {\n  top: max(var(--offset), env(safe-area-inset-top));\n}\n:where([data-sonner-toaster][data-y-position=bottom]) {\n  bottom: max(var(--offset), env(safe-area-inset-bottom));\n}\n:where([data-sonner-toast]) {\n  --y: translateY(100%);\n  --lift-amount: calc(var(--lift) * var(--gap));\n  z-index: var(--z-index);\n  position: absolute;\n  opacity: 0;\n  transform: var(--y);\n  filter: blur(0);\n  touch-action: none;\n  transition:\n    transform 400ms,\n    opacity 400ms,\n    height 400ms,\n    box-shadow 200ms;\n  box-sizing: border-box;\n  outline: none;\n  overflow-wrap: anywhere;\n}\n:where([data-sonner-toast][data-styled=true]) {\n  padding: 16px;\n  background: var(--normal-bg);\n  border: 1px solid var(--normal-border);\n  color: var(--normal-text);\n  border-radius: var(--border-radius);\n  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);\n  width: var(--width);\n  font-size: 13px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n:where([data-sonner-toast]:focus-visible) {\n  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1), 0 0 0 2px rgba(0, 0, 0, 0.2);\n}\n:where([data-sonner-toast][data-y-position=top]) {\n  top: 0;\n  --y: translateY(-100%);\n  --lift: 1;\n  --lift-amount: calc(1 * var(--gap));\n}\n:where([data-sonner-toast][data-y-position=bottom]) {\n  bottom: 0;\n  --y: translateY(100%);\n  --lift: -1;\n  --lift-amount: calc(var(--lift) * var(--gap));\n}\n:where([data-sonner-toast]) :where([data-description]) {\n  font-weight: 400;\n  line-height: 1.4;\n  color: inherit;\n}\n:where([data-sonner-toast]) :where([data-title]) {\n  font-weight: 500;\n  line-height: 1.5;\n  color: inherit;\n}\n:where([data-sonner-toast]) :where([data-icon]) {\n  display: flex;\n  height: 16px;\n  width: 16px;\n  position: relative;\n  justify-content: flex-start;\n  align-items: center;\n  flex-shrink: 0;\n  margin-left: var(--toast-icon-margin-start);\n  margin-right: var(--toast-icon-margin-end);\n}\n:where([data-sonner-toast][data-promise=true]) :where([data-icon]) > svg {\n  opacity: 0;\n  transform: scale(0.8);\n  transform-origin: center;\n  animation: sonner-fade-in 300ms ease forwards;\n}\n:where([data-sonner-toast]) :where([data-icon]) > * {\n  flex-shrink: 0;\n}\n:where([data-sonner-toast]) :where([data-icon]) svg {\n  margin-left: var(--toast-svg-margin-start);\n  margin-right: var(--toast-svg-margin-end);\n}\n:where([data-sonner-toast]) :where([data-content]) {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n[data-sonner-toast][data-styled=true] [data-button] {\n  border-radius: 4px;\n  padding-left: 8px;\n  padding-right: 8px;\n  height: 24px;\n  font-size: 12px;\n  color: var(--normal-bg);\n  background: var(--normal-text);\n  margin-left: var(--toast-button-margin-start);\n  margin-right: var(--toast-button-margin-end);\n  border: none;\n  cursor: pointer;\n  outline: none;\n  display: flex;\n  align-items: center;\n  flex-shrink: 0;\n  transition: opacity 400ms, box-shadow 200ms;\n}\n:where([data-sonner-toast]) :where([data-button]):focus-visible {\n  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.4);\n}\n:where([data-sonner-toast]) :where([data-button]):first-of-type {\n  margin-left: var(--toast-button-margin-start);\n  margin-right: var(--toast-button-margin-end);\n}\n:where([data-sonner-toast]) :where([data-cancel]) {\n  color: var(--normal-text);\n  background: rgba(0, 0, 0, 0.08);\n}\n:where([data-sonner-toast][data-theme=dark]) :where([data-cancel]) {\n  background: rgba(255, 255, 255, 0.3);\n}\n:where([data-sonner-toast]) :where([data-close-button]) {\n  position: absolute;\n  left: var(--toast-close-button-start);\n  right: var(--toast-close-button-end);\n  top: 0;\n  height: 20px;\n  width: 20px;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  padding: 0;\n  background: var(--gray1);\n  color: var(--gray12);\n  border: 1px solid var(--gray4);\n  transform: var(--toast-close-button-transform);\n  border-radius: 50%;\n  cursor: pointer;\n  z-index: 1;\n  transition:\n    opacity 100ms,\n    background 200ms,\n    border-color 200ms;\n}\n:where([data-sonner-toast]) :where([data-close-button]):focus-visible {\n  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1), 0 0 0 2px rgba(0, 0, 0, 0.2);\n}\n:where([data-sonner-toast]) :where([data-disabled=true]) {\n  cursor: not-allowed;\n}\n:where([data-sonner-toast]):hover :where([data-close-button]):hover {\n  background: var(--gray2);\n  border-color: var(--gray5);\n}\n:where([data-sonner-toast][data-swiping=true])::before {\n  content: "";\n  position: absolute;\n  left: 0;\n  right: 0;\n  height: 100%;\n  z-index: -1;\n}\n:where([data-sonner-toast][data-y-position=top][data-swiping=true])::before {\n  bottom: 50%;\n  transform: scaleY(3) translateY(50%);\n}\n:where([data-sonner-toast][data-y-position=bottom][data-swiping=true])::before {\n  top: 50%;\n  transform: scaleY(3) translateY(-50%);\n}\n:where([data-sonner-toast][data-swiping=false][data-removed=true])::before {\n  content: "";\n  position: absolute;\n  inset: 0;\n  transform: scaleY(2);\n}\n:where([data-sonner-toast])::after {\n  content: "";\n  position: absolute;\n  left: 0;\n  height: calc(var(--gap) + 1px);\n  bottom: 100%;\n  width: 100%;\n}\n:where([data-sonner-toast][data-mounted=true]) {\n  --y: translateY(0);\n  opacity: 1;\n}\n:where([data-sonner-toast][data-expanded=false][data-front=false]) {\n  --scale: var(--toasts-before) * 0.05 + 1;\n  --y: translateY(calc(var(--lift-amount) * var(--toasts-before))) scale(calc(-1 * var(--scale)));\n  height: var(--front-toast-height);\n}\n:where([data-sonner-toast]) > * {\n  transition: opacity 400ms;\n}\n:where([data-sonner-toast][data-expanded=false][data-front=false][data-styled=true]) > * {\n  opacity: 0;\n}\n:where([data-sonner-toast][data-visible=false]) {\n  opacity: 0;\n  pointer-events: none;\n}\n:where([data-sonner-toast][data-mounted=true][data-expanded=true]) {\n  --y: translateY(calc(var(--lift) * var(--offset)));\n  height: var(--initial-height);\n}\n:where([data-sonner-toast][data-removed=true][data-front=true][data-swipe-out=false]) {\n  --y: translateY(calc(var(--lift) * -100%));\n  opacity: 0;\n}\n:where([data-sonner-toast][data-removed=true][data-front=false][data-swipe-out=false][data-expanded=true]) {\n  --y: translateY(calc(var(--lift) * var(--offset) + var(--lift) * -100%));\n  opacity: 0;\n}\n:where([data-sonner-toast][data-removed=true][data-front=false][data-swipe-out=false][data-expanded=false]) {\n  --y: translateY(40%);\n  opacity: 0;\n  transition: transform 500ms, opacity 200ms;\n}\n:where([data-sonner-toast][data-removed=true][data-front=false])::before {\n  height: calc(var(--initial-height) + 20%);\n}\n[data-sonner-toast][data-swiping=true] {\n  transform: var(--y) translateY(var(--swipe-amount, 0px));\n  transition: none;\n}\n[data-sonner-toast][data-swipe-out=true][data-y-position=bottom],\n[data-sonner-toast][data-swipe-out=true][data-y-position=top] {\n  animation: swipe-out 200ms ease-out forwards;\n}\n@keyframes swipe-out {\n  from {\n    transform: translateY(calc(var(--lift) * var(--offset) + var(--swipe-amount)));\n    opacity: 1;\n  }\n  to {\n    transform: translateY(calc(var(--lift) * var(--offset) + var(--swipe-amount) + var(--lift) * -100%));\n    opacity: 0;\n  }\n}\n@media (max-width: 600px) {\n  [data-sonner-toaster] {\n    position: fixed;\n    --mobile-offset: 16px;\n    right: var(--mobile-offset);\n    left: var(--mobile-offset);\n    width: 100%;\n  }\n  [data-sonner-toaster] [data-sonner-toast] {\n    left: 0;\n    right: 0;\n    width: calc(100% - var(--mobile-offset) * 2);\n  }\n  [data-sonner-toaster][data-x-position=left] {\n    left: var(--mobile-offset);\n  }\n  [data-sonner-toaster][data-y-position=bottom] {\n    bottom: 20px;\n  }\n  [data-sonner-toaster][data-y-position=top] {\n    top: 20px;\n  }\n  [data-sonner-toaster][data-x-position=center] {\n    left: var(--mobile-offset);\n    right: var(--mobile-offset);\n    transform: none;\n  }\n}\n[data-sonner-toaster][data-theme=light] {\n  --normal-bg: #fff;\n  --normal-border: var(--gray4);\n  --normal-text: var(--gray12);\n  --success-bg: hsl(143, 85%, 96%);\n  --success-border: hsl(145, 92%, 91%);\n  --success-text: hsl(140, 100%, 27%);\n  --info-bg: hsl(208, 100%, 97%);\n  --info-border: hsl(221, 91%, 91%);\n  --info-text: hsl(210, 92%, 45%);\n  --warning-bg: hsl(49, 100%, 97%);\n  --warning-border: hsl(49, 91%, 91%);\n  --warning-text: hsl(31, 92%, 45%);\n  --error-bg: hsl(359, 100%, 97%);\n  --error-border: hsl(359, 100%, 94%);\n  --error-text: hsl(360, 100%, 45%);\n}\n[data-sonner-toaster][data-theme=light] [data-sonner-toast][data-invert=true] {\n  --normal-bg: #000;\n  --normal-border: hsl(0, 0%, 20%);\n  --normal-text: var(--gray1);\n}\n[data-sonner-toaster][data-theme=dark] [data-sonner-toast][data-invert=true] {\n  --normal-bg: #fff;\n  --normal-border: var(--gray3);\n  --normal-text: var(--gray12);\n}\n[data-sonner-toaster][data-theme=dark] {\n  --normal-bg: #000;\n  --normal-border: hsl(0, 0%, 20%);\n  --normal-text: var(--gray1);\n  --success-bg: hsl(150, 100%, 6%);\n  --success-border: hsl(147, 100%, 12%);\n  --success-text: hsl(150, 86%, 65%);\n  --info-bg: hsl(215, 100%, 6%);\n  --info-border: hsl(223, 100%, 12%);\n  --info-text: hsl(216, 87%, 65%);\n  --warning-bg: hsl(64, 100%, 6%);\n  --warning-border: hsl(60, 100%, 12%);\n  --warning-text: hsl(46, 87%, 65%);\n  --error-bg: hsl(358, 76%, 10%);\n  --error-border: hsl(357, 89%, 16%);\n  --error-text: hsl(358, 100%, 81%);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=success] {\n  background: var(--success-bg);\n  border-color: var(--success-border);\n  color: var(--success-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=success] [data-close-button] {\n  background: var(--success-bg);\n  border-color: var(--success-border);\n  color: var(--success-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=info] {\n  background: var(--info-bg);\n  border-color: var(--info-border);\n  color: var(--info-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=info] [data-close-button] {\n  background: var(--info-bg);\n  border-color: var(--info-border);\n  color: var(--info-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=warning] {\n  background: var(--warning-bg);\n  border-color: var(--warning-border);\n  color: var(--warning-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=warning] [data-close-button] {\n  background: var(--warning-bg);\n  border-color: var(--warning-border);\n  color: var(--warning-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=error] {\n  background: var(--error-bg);\n  border-color: var(--error-border);\n  color: var(--error-text);\n}\n[data-rich-colors=true] [data-sonner-toast][data-type=error] [data-close-button] {\n  background: var(--error-bg);\n  border-color: var(--error-border);\n  color: var(--error-text);\n}\n.sonner-loading-wrapper {\n  --size: 16px;\n  height: var(--size);\n  width: var(--size);\n  position: absolute;\n  inset: 0;\n  z-index: 10;\n}\n.sonner-loading-wrapper[data-visible=false] {\n  transform-origin: center;\n  animation: sonner-fade-out 0.2s ease forwards;\n}\n.sonner-spinner {\n  position: relative;\n  top: 50%;\n  left: 50%;\n  height: var(--size);\n  width: var(--size);\n}\n.sonner-loading-bar {\n  animation: sonner-spin 1.2s linear infinite;\n  background: var(--gray11);\n  border-radius: 6px;\n  height: 8%;\n  left: -10%;\n  position: absolute;\n  top: -3.9%;\n  width: 24%;\n}\n.sonner-loading-bar:nth-child(1) {\n  animation-delay: -1.2s;\n  transform: rotate(0.0001deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(2) {\n  animation-delay: -1.1s;\n  transform: rotate(30deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(3) {\n  animation-delay: -1s;\n  transform: rotate(60deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(4) {\n  animation-delay: -0.9s;\n  transform: rotate(90deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(5) {\n  animation-delay: -0.8s;\n  transform: rotate(120deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(6) {\n  animation-delay: -0.7s;\n  transform: rotate(150deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(7) {\n  animation-delay: -0.6s;\n  transform: rotate(180deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(8) {\n  animation-delay: -0.5s;\n  transform: rotate(210deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(9) {\n  animation-delay: -0.4s;\n  transform: rotate(240deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(10) {\n  animation-delay: -0.3s;\n  transform: rotate(270deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(11) {\n  animation-delay: -0.2s;\n  transform: rotate(300deg) translate(146%);\n}\n.sonner-loading-bar:nth-child(12) {\n  animation-delay: -0.1s;\n  transform: rotate(330deg) translate(146%);\n}\n@keyframes sonner-fade-in {\n  0% {\n    opacity: 0;\n    transform: scale(0.8);\n  }\n  100% {\n    opacity: 1;\n    transform: scale(1);\n  }\n}\n@keyframes sonner-fade-out {\n  0% {\n    opacity: 1;\n    transform: scale(1);\n  }\n  100% {\n    opacity: 0;\n    transform: scale(0.8);\n  }\n}\n@keyframes sonner-spin {\n  0% {\n    opacity: 1;\n  }\n  100% {\n    opacity: 0.15;\n  }\n}\n@media (prefers-reduced-motion) {\n  [data-sonner-toast],\n  [data-sonner-toast] > *,\n  .sonner-loading-bar {\n    transition: none !important;\n    animation: none !important;\n  }\n}\n.sonner-loader {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n  transform-origin: center;\n  transition: opacity 200ms, transform 200ms;\n}\n.sonner-loader[data-visible=false] {\n  opacity: 0;\n  transform: scale(0.8) translate(-50%, -50%);\n}\n');
var bars = Array(12).fill(0);
function Loader(props) {
  return (() => {
    var _el$ = _tmpl$$O(), _el$2 = _el$.firstChild;
    insert(_el$2, createComponent(For, {
      each: bars,
      children: () => _tmpl$2$e()
    }));
    createRenderEffect(() => setAttribute(_el$, "data-visible", props.visible));
    return _el$;
  })();
}
function SuccessIcon() {
  return _tmpl$3$d();
}
function WarningIcon() {
  return _tmpl$4$b();
}
function InfoIcon() {
  return _tmpl$5$a();
}
function ErrorIcon() {
  return _tmpl$6$a();
}
function getAsset(type) {
  switch (type) {
    case "success":
      return SuccessIcon;
    case "info":
      return InfoIcon;
    case "warning":
      return WarningIcon;
    case "error":
      return ErrorIcon;
    default:
      return null;
  }
}
var toastsCounter = 0;
var Observer = class {
  constructor() {
    __publicField(this, "subscribers");
    __publicField(this, "toasts");
    // We use arrow functions to maintain the correct `this` reference
    __publicField(this, "subscribe", (subscriber) => {
      this.subscribers.push(subscriber);
      return () => {
        const index = this.subscribers.indexOf(subscriber);
        this.subscribers.splice(index, 1);
      };
    });
    __publicField(this, "publish", (data) => {
      this.subscribers.forEach((subscriber) => subscriber(data));
    });
    __publicField(this, "addToast", (data) => {
      this.publish(data);
      this.toasts = [...this.toasts, data];
    });
    __publicField(this, "create", (data) => {
      var _a;
      const {
        message,
        ...rest
      } = data;
      const id = typeof (data == null ? void 0 : data.id) === "number" || data.id && ((_a = data.id) == null ? void 0 : _a.length) > 0 ? data.id : toastsCounter++;
      const alreadyExists = this.toasts.find((toast2) => {
        return toast2.id === id;
      });
      if (alreadyExists) {
        this.toasts = this.toasts.map((toast2) => {
          if (toast2.id === id) {
            this.publish({
              ...toast2,
              ...data,
              id,
              title: message
            });
            return {
              ...toast2,
              ...data,
              id,
              title: message
            };
          }
          return toast2;
        });
      } else {
        this.addToast({
          title: message,
          ...rest,
          id
        });
      }
      return id;
    });
    __publicField(this, "dismiss", (id) => {
      if (!id) {
        this.toasts.forEach((toast2) => {
          this.subscribers.forEach((subscriber) => subscriber({
            id: toast2.id,
            dismiss: true
          }));
        });
      }
      this.subscribers.forEach((subscriber) => subscriber({
        id,
        dismiss: true
      }));
      return id;
    });
    __publicField(this, "message", (message, data) => {
      return this.create({
        ...data,
        message
      });
    });
    __publicField(this, "error", (message, data) => {
      return this.create({
        ...data,
        message,
        type: "error"
      });
    });
    __publicField(this, "success", (message, data) => {
      return this.create({
        ...data,
        type: "success",
        message
      });
    });
    __publicField(this, "info", (message, data) => {
      return this.create({
        ...data,
        type: "info",
        message
      });
    });
    __publicField(this, "warning", (message, data) => {
      return this.create({
        ...data,
        type: "warning",
        message
      });
    });
    __publicField(this, "promise", (promise, data) => {
      if (!data) {
        return;
      }
      let id;
      if (data.loading !== void 0) {
        id = this.create({
          ...data,
          promise,
          type: "loading",
          message: data.loading
        });
      }
      const p = promise instanceof Promise ? promise : promise();
      let shouldDismiss = id !== void 0;
      p.then((response) => {
        if (response && typeof response.ok === "boolean" && !response.ok) {
          shouldDismiss = false;
          const message = typeof data.error === "function" ? data.error(`HTTP error! status: ${response.status}`) : data.error;
          this.create({
            id,
            type: "error",
            message
          });
        } else if (data.success !== void 0) {
          shouldDismiss = false;
          const message = typeof data.success === "function" ? data.success(response) : data.success;
          this.create({
            id,
            type: "success",
            message
          });
        }
      }).catch((error) => {
        if (data.error !== void 0) {
          shouldDismiss = false;
          const message = typeof data.error === "function" ? data.error(error) : data.error;
          this.create({
            id,
            type: "error",
            message
          });
        }
      }).finally(() => {
        var _a;
        if (shouldDismiss) {
          this.dismiss(id);
          id = void 0;
        }
        (_a = data.finally) == null ? void 0 : _a.call(data);
      });
      return id;
    });
    __publicField(this, "loading", (message, data) => {
      return this.create({
        ...data,
        type: "loading",
        message
      });
    });
    // We can't provide the toast we just created as a prop as we didn't create it yet, so we can create a default toast object, I just don't know how to use function in argument when calling()?
    __publicField(this, "custom", (jsx, data) => {
      const id = (data == null ? void 0 : data.id) || toastsCounter++;
      this.publish({
        jsx: jsx(id),
        id,
        ...data
      });
      return id;
    });
    this.subscribers = [];
    this.toasts = [];
  }
};
var ToastState = new Observer();
function toastFunction(message, data) {
  const id = (data == null ? void 0 : data.id) || toastsCounter++;
  ToastState.addToast({
    title: message,
    ...data,
    id
  });
  return id;
}
var basicToast = toastFunction;
var toast = Object.assign(basicToast, {
  success: ToastState.success,
  info: ToastState.info,
  warning: ToastState.warning,
  error: ToastState.error,
  custom: ToastState.custom,
  message: ToastState.message,
  promise: ToastState.promise,
  dismiss: ToastState.dismiss,
  loading: ToastState.loading
});
function useIsDocumentHidden() {
  const [isDocumentHidden, setIsDocumentHidden] = createSignal(false);
  onMount(() => {
    const callback = () => {
      setIsDocumentHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", callback);
    onCleanup(() => {
      window.removeEventListener("visibilitychange", callback);
    });
  });
  return isDocumentHidden;
}
var VISIBLE_TOASTS_AMOUNT = 3;
var VIEWPORT_OFFSET = "32px";
var TOAST_LIFETIME = 4e3;
var TOAST_WIDTH = 356;
var GAP = 14;
var SWIPE_TRESHOLD = 20;
var TIME_BEFORE_UNMOUNT = 200;
function _cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
var Toast = (props) => {
  const [mounted, setMounted] = createSignal(false);
  const [removed, setRemoved] = createSignal(false);
  const [swiping, setSwiping] = createSignal(false);
  const [swipeOut, setSwipeOut] = createSignal(false);
  const [offsetBeforeRemove, setOffsetBeforeRemove] = createSignal(0);
  const [initialHeight, setInitialHeight] = createSignal(0);
  let toastRef;
  const isFront = () => props.index === 0;
  const isVisible = () => props.index + 1 <= props.visibleToasts;
  const toastType = () => props.toast.type;
  const toastClassname = () => props.toast.class || "";
  const toastDescriptionClassname = () => props.toast.descriptionClass || "";
  const propsWithDefaults = mergeProps({
    gap: GAP
  }, props);
  const heightIndex = () => props.heights.findIndex((height) => height.toastId === props.toast.id) || 0;
  const duration = () => props.toast.duration || props.duration || TOAST_LIFETIME;
  let closeTimerStartTimeRef = 0;
  let lastCloseTimerStartTimeRef = 0;
  const [pointerStartRef, setPointerStartRef] = createSignal(null);
  const coords = () => props.position.split("-");
  const toastsHeightBefore = () => {
    return props.heights.reduce((prev, curr, reducerIndex) => {
      if (reducerIndex >= heightIndex()) return prev;
      return prev + curr.height;
    }, 0);
  };
  const isDocumentHidden = useIsDocumentHidden();
  const invert = () => props.toast.invert || props.invert;
  const disabled = () => toastType() === "loading";
  const offset = () => heightIndex() * propsWithDefaults.gap + toastsHeightBefore();
  function getLoadingIcon() {
    var _a;
    if ((_a = props.icons) == null ? void 0 : _a.loading) {
      return (() => {
        var _el$8 = _tmpl$7$a();
        insert(_el$8, () => props.icons.loading);
        createRenderEffect(() => setAttribute(_el$8, "data-visible", toastType() === "loading"));
        return _el$8;
      })();
    }
    return createComponent(Loader, {
      get visible() {
        return toastType() === "loading";
      }
    });
  }
  onMount(() => {
    setMounted(true);
  });
  onMount(() => {
    const toastNode = toastRef;
    const originalHeight = toastNode.style.height;
    toastNode.style.height = "auto";
    const newHeight = toastNode.getBoundingClientRect().height;
    toastNode.style.height = originalHeight;
    setInitialHeight(newHeight);
    createEffect(() => {
      props.setHeights((heights) => {
        const alreadyExists = heights.find((height) => height.toastId === props.toast.id);
        if (!alreadyExists) return [{
          toastId: props.toast.id,
          height: newHeight,
          position: props.toast.position
        }, ...heights];
        else return heights.map((height) => height.toastId === props.toast.id ? {
          ...height,
          height: newHeight
        } : height);
      });
    });
  });
  const deleteToast = () => {
    setRemoved(true);
    setOffsetBeforeRemove(offset());
    props.setHeights((h) => h.filter((height) => height.toastId !== props.toast.id));
    setTimeout(() => {
      props.removeToast(props.toast);
    }, TIME_BEFORE_UNMOUNT);
  };
  let remainingTime = duration();
  createEffect(on(() => [props.expanded, props.interacting, props.toast, duration(), props.toast.promise, toastType(), props.pauseWhenPageIsHidden, isDocumentHidden()], ([expanded, interacting, toast2, duration2, promise, toastType2, pauseWhenPageIsHidden, isDocumentHidden2]) => {
    if (promise && toastType2 === "loading" || duration2 === Number.POSITIVE_INFINITY) return;
    let timeoutId;
    const pauseTimer = () => {
      if (lastCloseTimerStartTimeRef < closeTimerStartTimeRef) {
        const elapsedTime = (/* @__PURE__ */ new Date()).getTime() - closeTimerStartTimeRef;
        remainingTime = remainingTime - elapsedTime;
      }
      lastCloseTimerStartTimeRef = (/* @__PURE__ */ new Date()).getTime();
    };
    const startTimer = () => {
      closeTimerStartTimeRef = (/* @__PURE__ */ new Date()).getTime();
      timeoutId = setTimeout(() => {
        var _a;
        (_a = toast2.onAutoClose) == null ? void 0 : _a.call(toast2, toast2);
        deleteToast();
      }, remainingTime);
    };
    if (expanded || interacting || pauseWhenPageIsHidden && isDocumentHidden2) pauseTimer();
    else startTimer();
    onCleanup(() => {
      clearTimeout(timeoutId);
    });
  }));
  createEffect(on(() => props.toast.id, (toastId) => {
    const toastNode = toastRef;
    if (toastNode) {
      const height = toastNode.getBoundingClientRect().height;
      setInitialHeight(height);
      props.setHeights((h) => [{
        toastId,
        height,
        position: props.toast.position
      }, ...h]);
      onCleanup(() => {
        props.setHeights((h) => h.filter((height2) => height2.toastId !== toastId));
      });
    }
  }));
  createEffect(on(() => props.toast.delete, (d) => {
    if (d) deleteToast();
  }));
  return (() => {
    var _el$9 = _tmpl$9$6();
    _el$9.$$pointermove = (event) => {
      if (!pointerStartRef()) return;
      const yPosition = event.clientY - pointerStartRef().y;
      const xPosition = event.clientX - pointerStartRef().x;
      const clamp = coords()[0] === "top" ? Math.min : Math.max;
      const clampedY = clamp(0, yPosition);
      const swipeStartThreshold = event.pointerType === "touch" ? 10 : 2;
      const isAllowedToSwipe = Math.abs(clampedY) > swipeStartThreshold;
      if (isAllowedToSwipe) {
        toastRef == null ? void 0 : toastRef.style.setProperty("--swipe-amount", `${yPosition}px`);
      } else if (Math.abs(xPosition) > swipeStartThreshold) {
        setPointerStartRef(null);
      }
    };
    _el$9.$$pointerup = () => {
      var _a, _b;
      if (swipeOut()) return;
      setPointerStartRef(null);
      const swipeAmount = Number((toastRef == null ? void 0 : toastRef.style.getPropertyValue("--swipe-amount").replace("px", "")) || 0);
      if (Math.abs(swipeAmount) >= SWIPE_TRESHOLD) {
        setOffsetBeforeRemove(offset());
        (_b = (_a = props.toast).onDismiss) == null ? void 0 : _b.call(_a, props.toast);
        deleteToast();
        setSwipeOut(true);
        return;
      }
      toastRef == null ? void 0 : toastRef.style.setProperty("--swipe-amount", "0px");
      setSwiping(false);
    };
    _el$9.$$pointerdown = (event) => {
      if (disabled()) return;
      setOffsetBeforeRemove(offset());
      event.target.setPointerCapture(event.pointerId);
      if (event.target.tagName === "BUTTON") return;
      setSwiping(true);
      setPointerStartRef({
        x: event.clientX,
        y: event.clientY
      });
    };
    var _ref$ = toastRef;
    typeof _ref$ === "function" ? use(_ref$, _el$9) : toastRef = _el$9;
    insert(_el$9, createComponent(Show, {
      get when() {
        return props.closeButton && !props.toast.jsx;
      },
      get children() {
        var _el$10 = _tmpl$8$8();
        addEventListener(_el$10, "click", disabled() ? void 0 : () => {
          var _a, _b;
          deleteToast();
          (_b = (_a = props.toast).onDismiss) == null ? void 0 : _b.call(_a, props.toast);
        }, true);
        createRenderEffect((_p$) => {
          var _a, _b, _c;
          var _v$ = disabled(), _v$2 = _cn((_a = props.classes) == null ? void 0 : _a.closeButton, (_c = (_b = props.toast) == null ? void 0 : _b.classes) == null ? void 0 : _c.closeButton);
          _v$ !== _p$.e && setAttribute(_el$10, "data-disabled", _p$.e = _v$);
          _v$2 !== _p$.t && className(_el$10, _p$.t = _v$2);
          return _p$;
        }, {
          e: void 0,
          t: void 0
        });
        return _el$10;
      }
    }), null);
    insert(_el$9, createComponent(Show, {
      get when() {
        return props.toast.jsx || props.toast.title instanceof Element;
      },
      get fallback() {
        return [createComponent(Show, {
          get when() {
            return toastType() || props.toast.icon || props.toast.promise;
          },
          get children() {
            var _el$11 = _tmpl$10$5();
            insert(_el$11, (() => {
              var _c$ = memo(() => !!(props.toast.promise || props.toast.type === "loading" && !props.toast.icon));
              return () => _c$() ? props.toast.icon || getLoadingIcon() : null;
            })(), null);
            insert(_el$11, (() => {
              var _c$2 = memo(() => props.toast.type !== "loading");
              return () => {
                var _a;
                return _c$2() ? props.toast.icon || ((_a = props.icons) == null ? void 0 : _a[toastType()]) || getAsset(toastType())() : null;
              };
            })(), null);
            return _el$11;
          }
        }), (() => {
          var _el$12 = _tmpl$12$4(), _el$13 = _el$12.firstChild;
          insert(_el$13, () => props.toast.title);
          insert(_el$12, createComponent(Show, {
            get when() {
              return props.toast.description;
            },
            get children() {
              var _el$14 = _tmpl$11$5();
              insert(_el$14, () => props.toast.description);
              createRenderEffect(() => {
                var _a, _b, _c;
                return className(_el$14, _cn(props.descriptionClass, toastDescriptionClassname(), (_a = props.classes) == null ? void 0 : _a.description, (_c = (_b = props.toast) == null ? void 0 : _b.classes) == null ? void 0 : _c.description));
              });
              return _el$14;
            }
          }), null);
          createRenderEffect(() => {
            var _a, _b, _c;
            return className(_el$13, _cn((_a = props.classes) == null ? void 0 : _a.title, (_c = (_b = props.toast) == null ? void 0 : _b.classes) == null ? void 0 : _c.title));
          });
          return _el$12;
        })(), createComponent(Show, {
          get when() {
            return props.toast.cancel;
          },
          get children() {
            var _el$15 = _tmpl$13$2();
            _el$15.$$click = () => {
              var _a;
              deleteToast();
              if ((_a = props.toast.cancel) == null ? void 0 : _a.onClick) props.toast.cancel.onClick();
            };
            insert(_el$15, () => props.toast.cancel.label);
            createRenderEffect((_p$) => {
              var _a, _b, _c;
              var _v$20 = props.toast.cancelButtonStyle || props.cancelButtonStyle, _v$21 = _cn((_a = props.classes) == null ? void 0 : _a.cancelButton, (_c = (_b = props.toast) == null ? void 0 : _b.classes) == null ? void 0 : _c.cancelButton);
              _p$.e = style(_el$15, _v$20, _p$.e);
              _v$21 !== _p$.t && className(_el$15, _p$.t = _v$21);
              return _p$;
            }, {
              e: void 0,
              t: void 0
            });
            return _el$15;
          }
        }), createComponent(Show, {
          get when() {
            return props.toast.action;
          },
          get children() {
            var _el$16 = _tmpl$14$2();
            _el$16.$$click = (event) => {
              var _a;
              (_a = props.toast.action) == null ? void 0 : _a.onClick(event);
              if (event.defaultPrevented) return;
              deleteToast();
            };
            insert(_el$16, () => props.toast.action.label);
            createRenderEffect((_p$) => {
              var _a, _b, _c;
              var _v$22 = props.toast.actionButtonStyle || props.actionButtonStyle, _v$23 = _cn((_a = props.classes) == null ? void 0 : _a.actionButton, (_c = (_b = props.toast) == null ? void 0 : _b.classes) == null ? void 0 : _c.actionButton);
              _p$.e = style(_el$16, _v$22, _p$.e);
              _v$23 !== _p$.t && className(_el$16, _p$.t = _v$23);
              return _p$;
            }, {
              e: void 0,
              t: void 0
            });
            return _el$16;
          }
        })];
      },
      get children() {
        return props.toast.jsx || props.toast.title;
      }
    }), null);
    createRenderEffect((_p$) => {
      var _a, _b, _c, _d, _e, _f, _g;
      var _v$3 = props.toast.important ? "assertive" : "polite", _v$4 = _cn(props.class, toastClassname(), (_a = props.classes) == null ? void 0 : _a.toast, (_c = (_b = props.toast) == null ? void 0 : _b.classes) == null ? void 0 : _c.toast, (_d = props.classes) == null ? void 0 : _d.default, (_e = props.classes) == null ? void 0 : _e[toastType()], (_g = (_f = props.toast) == null ? void 0 : _f.classes) == null ? void 0 : _g[toastType()]), _v$5 = !(props.toast.jsx || props.toast.unstyled || props.unstyled), _v$6 = mounted(), _v$7 = Boolean(props.toast.promise), _v$8 = removed(), _v$9 = isVisible(), _v$10 = coords()[0], _v$11 = coords()[1], _v$12 = props.index, _v$13 = isFront(), _v$14 = swiping(), _v$15 = toastType(), _v$16 = invert(), _v$17 = swipeOut(), _v$18 = Boolean(props.expanded || props.expandByDefault && mounted()), _v$19 = {
        "--index": props.index,
        "--toasts-before": props.index,
        "--z-index": props.toasts.length - props.index,
        "--offset": `${removed() ? offsetBeforeRemove() : offset()}px`,
        "--initial-height": props.expandByDefault ? "auto" : `${initialHeight()}px`,
        ...props.style,
        ...props.toast.style
      };
      _v$3 !== _p$.e && setAttribute(_el$9, "aria-live", _p$.e = _v$3);
      _v$4 !== _p$.t && className(_el$9, _p$.t = _v$4);
      _v$5 !== _p$.a && setAttribute(_el$9, "data-styled", _p$.a = _v$5);
      _v$6 !== _p$.o && setAttribute(_el$9, "data-mounted", _p$.o = _v$6);
      _v$7 !== _p$.i && setAttribute(_el$9, "data-promise", _p$.i = _v$7);
      _v$8 !== _p$.n && setAttribute(_el$9, "data-removed", _p$.n = _v$8);
      _v$9 !== _p$.s && setAttribute(_el$9, "data-visible", _p$.s = _v$9);
      _v$10 !== _p$.h && setAttribute(_el$9, "data-y-position", _p$.h = _v$10);
      _v$11 !== _p$.r && setAttribute(_el$9, "data-x-position", _p$.r = _v$11);
      _v$12 !== _p$.d && setAttribute(_el$9, "data-index", _p$.d = _v$12);
      _v$13 !== _p$.l && setAttribute(_el$9, "data-front", _p$.l = _v$13);
      _v$14 !== _p$.u && setAttribute(_el$9, "data-swiping", _p$.u = _v$14);
      _v$15 !== _p$.c && setAttribute(_el$9, "data-type", _p$.c = _v$15);
      _v$16 !== _p$.w && setAttribute(_el$9, "data-invert", _p$.w = _v$16);
      _v$17 !== _p$.m && setAttribute(_el$9, "data-swipe-out", _p$.m = _v$17);
      _v$18 !== _p$.f && setAttribute(_el$9, "data-expanded", _p$.f = _v$18);
      _p$.y = style(_el$9, _v$19, _p$.y);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0,
      s: void 0,
      h: void 0,
      r: void 0,
      d: void 0,
      l: void 0,
      u: void 0,
      c: void 0,
      w: void 0,
      m: void 0,
      f: void 0,
      y: void 0
    });
    return _el$9;
  })();
};
function getDocumentDirection() {
  if (typeof window === "undefined") return "ltr";
  if (typeof document === "undefined") return "ltr";
  const dirAttribute = document.documentElement.getAttribute("dir");
  if (dirAttribute === "auto" || !dirAttribute) return window.getComputedStyle(document.documentElement).direction;
  return dirAttribute;
}
var Toaster$1 = (props) => {
  const propsWithDefaults = mergeProps({
    position: "bottom-right",
    hotkey: ["altKey", "KeyT"],
    theme: "light",
    visibleToasts: VISIBLE_TOASTS_AMOUNT,
    dir: getDocumentDirection()
  }, props);
  const [toastsStore, setToastsStore] = createStore({
    toasts: []
  });
  const possiblePositions = () => {
    return Array.from(new Set([propsWithDefaults.position].concat(toastsStore.toasts.filter((toast2) => toast2.position).map((toast2) => toast2.position))));
  };
  const [heights, setHeights] = createSignal([]);
  const [expanded, setExpanded] = createSignal(false);
  const [interacting, setInteracting] = createSignal(false);
  let listRef;
  const hotkeyLabel = () => propsWithDefaults.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
  const [lastFocusedElementRef, setLastFocusedElementRef] = createSignal(null);
  const [isFocusedWithinRef, setIsFocusedWithinRef] = createSignal(false);
  const [actualTheme, setActualTheme] = createSignal(propsWithDefaults.theme !== "system" ? propsWithDefaults.theme : typeof window !== "undefined" ? window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : "light");
  const removeToast = (toast2) => setToastsStore("toasts", (toasts) => toasts.filter(({
    id
  }) => id !== toast2.id));
  onMount(() => {
    const unsub = ToastState.subscribe((toast2) => {
      if (toast2.dismiss) {
        setToastsStore("toasts", produce((_toasts) => {
          _toasts.forEach((t) => {
            if (t.id === toast2.id) t.delete = true;
          });
        }));
        return;
      }
      const changedIndex = toastsStore.toasts.findIndex((t) => t.id === toast2.id);
      if (changedIndex !== -1) {
        setToastsStore("toasts", [changedIndex], reconcile(toast2));
        return;
      }
      setToastsStore("toasts", produce((_toasts) => {
        _toasts.unshift(toast2);
      }));
    });
    onCleanup(() => {
      unsub();
    });
  });
  createEffect(on(() => propsWithDefaults.theme, (theme) => {
    if (theme !== "system") {
      setActualTheme(theme);
      return;
    }
    if (typeof window === "undefined") return;
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", ({
      matches
    }) => {
      if (matches) setActualTheme("dark");
      else setActualTheme("light");
    });
  }));
  createEffect(() => {
    if (toastsStore.toasts.length <= 1) setExpanded(false);
  });
  onMount(() => {
    const handleKeyDown = (event) => {
      const isHotkeyPressed = propsWithDefaults.hotkey.every((key) => event[key] || event.code === key);
      if (isHotkeyPressed) {
        setExpanded(true);
        listRef == null ? void 0 : listRef.focus();
      }
      if (event.code === "Escape" && (document.activeElement === listRef || (listRef == null ? void 0 : listRef.contains(document.activeElement)))) setExpanded(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => {
      document.removeEventListener("keydown", handleKeyDown);
    });
  });
  createEffect(on(() => listRef, (ref) => {
    if (ref) {
      onCleanup(() => {
        var _a;
        if (lastFocusedElementRef()) {
          (_a = lastFocusedElementRef()) == null ? void 0 : _a.focus({
            preventScroll: true
          });
          setLastFocusedElementRef(null);
          setIsFocusedWithinRef(false);
        }
      });
    }
  }));
  return createComponent(Show, {
    get when() {
      return toastsStore.toasts.length > 0;
    },
    get children() {
      var _el$17 = _tmpl$15$2();
      insert(_el$17, createComponent(For, {
        get each() {
          return possiblePositions();
        },
        children: (position, index) => {
          const [y, x] = position.split("-");
          return (() => {
            var _el$18 = _tmpl$16$1();
            _el$18.$$pointerup = () => setInteracting(false);
            _el$18.$$pointerdown = () => {
              setInteracting(true);
            };
            _el$18.addEventListener("mouseleave", () => {
              if (!interacting()) setExpanded(false);
            });
            _el$18.$$mousemove = () => setExpanded(true);
            _el$18.addEventListener("mouseenter", () => setExpanded(true));
            _el$18.addEventListener("focus", (event) => {
              if (!isFocusedWithinRef()) {
                setIsFocusedWithinRef(true);
                setLastFocusedElementRef(event.relatedTarget);
              }
            });
            _el$18.addEventListener("blur", (event) => {
              var _a;
              if (isFocusedWithinRef() && !event.currentTarget.contains(event.relatedTarget)) {
                setIsFocusedWithinRef(false);
                if (lastFocusedElementRef()) {
                  (_a = lastFocusedElementRef()) == null ? void 0 : _a.focus({
                    preventScroll: true
                  });
                  setLastFocusedElementRef(null);
                }
              }
            });
            var _ref$2 = listRef;
            typeof _ref$2 === "function" ? use(_ref$2, _el$18) : listRef = _el$18;
            setAttribute(_el$18, "data-y-position", y);
            setAttribute(_el$18, "data-x-position", x);
            insert(_el$18, createComponent(For, {
              get each() {
                return toastsStore.toasts.filter((toast2) => !toast2.position && index() === 0 || toast2.position === position);
              },
              children: (toast2, index2) => createComponent(Toast, {
                get index() {
                  return index2();
                },
                get icons() {
                  return propsWithDefaults.icons;
                },
                toast: toast2,
                get duration() {
                  var _a;
                  return ((_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.duration) ?? props.duration;
                },
                get ["class"]() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.class;
                },
                get classes() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.classes;
                },
                get cancelButtonStyle() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.cancelButtonStyle;
                },
                get actionButtonStyle() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.actionButtonStyle;
                },
                get descriptionClass() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.descriptionClass;
                },
                get invert() {
                  return Boolean(propsWithDefaults.invert);
                },
                get visibleToasts() {
                  return propsWithDefaults.visibleToasts;
                },
                get closeButton() {
                  return Boolean(propsWithDefaults.closeButton);
                },
                get interacting() {
                  return interacting();
                },
                get position() {
                  return propsWithDefaults.position;
                },
                get style() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.style;
                },
                get unstyled() {
                  var _a;
                  return (_a = propsWithDefaults.toastOptions) == null ? void 0 : _a.unstyled;
                },
                removeToast,
                get toasts() {
                  return toastsStore.toasts;
                },
                get heights() {
                  return heights();
                },
                setHeights,
                get expandByDefault() {
                  return Boolean(propsWithDefaults.expand);
                },
                get gap() {
                  return propsWithDefaults.gap;
                },
                get expanded() {
                  return expanded();
                },
                get pauseWhenPageIsHidden() {
                  return propsWithDefaults.pauseWhenPageIsHidden;
                }
              })
            }));
            createRenderEffect((_p$) => {
              var _a;
              var _v$24 = propsWithDefaults.dir === "auto" ? getDocumentDirection() : propsWithDefaults.dir, _v$25 = propsWithDefaults.class, _v$26 = actualTheme(), _v$27 = propsWithDefaults.richColors, _v$28 = {
                "--front-toast-height": `${(_a = heights()[0]) == null ? void 0 : _a.height}px`,
                "--offset": typeof propsWithDefaults.offset === "number" ? `${propsWithDefaults.offset}px` : propsWithDefaults.offset || VIEWPORT_OFFSET,
                "--width": `${TOAST_WIDTH}px`,
                "--gap": `${GAP}px`,
                ...propsWithDefaults.style
              };
              _v$24 !== _p$.e && setAttribute(_el$18, "dir", _p$.e = _v$24);
              _v$25 !== _p$.t && className(_el$18, _p$.t = _v$25);
              _v$26 !== _p$.a && setAttribute(_el$18, "data-theme", _p$.a = _v$26);
              _v$27 !== _p$.o && setAttribute(_el$18, "data-rich-colors", _p$.o = _v$27);
              _p$.i = style(_el$18, _v$28, _p$.i);
              return _p$;
            }, {
              e: void 0,
              t: void 0,
              a: void 0,
              o: void 0,
              i: void 0
            });
            return _el$18;
          })();
        }
      }));
      createRenderEffect(() => setAttribute(_el$17, "aria-label", `Notifications ${hotkeyLabel()}`));
      return _el$17;
    }
  });
};
/*!
 * Original code by Emil Kowalski
 * MIT Licensed, Copyright 2023 Emil Kowalski, see https://github.com/emilkowalski/sonner/blob/main/LICENSE.md for details
 *
 * Credits:
 * https://github.com/emilkowalski/sonner/blob/main/src/index.tsx
 */
delegateEvents(["pointerdown", "pointerup", "pointermove", "click", "mousemove"]);
const log$D = Logger.create("Notify");
class Notify {
  static success(message, title) {
    log$D.info(`[SUCCESS] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    toast.success(title || "Success", {
      description: message
    });
  }
  static error(message, title) {
    log$D.error(`[ERROR] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    toast.error(title || "Error", {
      description: message
    });
  }
  static info(message, title) {
    log$D.info(`[INFO] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    toast.info(title || "Info", {
      description: message
    });
  }
  static warning(message, title) {
    log$D.warn(`[WARNING] ${title ? title + ": " : ""}${message.replace(/<[^>]*>?/gm, "")}`);
    toast.warning(title || "Warning", {
      description: message
    });
  }
  static successNow(message) {
    this.success(message);
  }
  static errorNow(message) {
    this.error(message);
  }
  static infoNow(message) {
    this.info(message);
  }
  static warningNow(message) {
    this.warning(message);
  }
  static promise(promise, messages) {
    return toast.promise(promise, messages);
  }
}
const log$C = Logger.create("EventBus");
class EventBus {
  constructor() {
    __publicField(this, "listeners", /* @__PURE__ */ new Map());
  }
  on(event, listener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, /* @__PURE__ */ new Set());
    }
    this.listeners.get(event).add(listener);
    return () => {
      this.off(event, listener);
    };
  }
  once(event, listener) {
    const wrapper = (data) => {
      this.off(event, wrapper);
      listener(data);
    };
    return this.on(event, wrapper);
  }
  emit(event, data) {
    const list = this.listeners.get(event);
    if (!list || list.size === 0) return;
    const handlers = Array.from(list);
    for (const handler of handlers) {
      try {
        handler(data);
      } catch (error) {
        log$C.error(`Error in event listener for "${String(event)}":`, error);
      }
    }
  }
  off(event, listener) {
    const list = this.listeners.get(event);
    if (list) {
      list.delete(listener);
      if (list.size === 0) {
        this.listeners.delete(event);
      }
    }
  }
  clear() {
    this.listeners.clear();
    log$C.debug("EventBus cleared");
  }
}
const locallyRequestedPause = /* @__PURE__ */ new WeakMap();
const pauseMethodHooks = /* @__PURE__ */ new WeakMap();
function observeGeoFSPause(geofs) {
  if (!geofs || typeof geofs.pause !== "function") return () => void 0;
  const existing = pauseMethodHooks.get(geofs);
  if (existing && geofs.pause === existing.wrapped) {
    existing.references += 1;
    return () => releasePauseHook(geofs, existing);
  }
  const original = geofs.pause;
  const hook = {
    original,
    wrapped: function(...args) {
      if (typeof args[0] === "boolean") {
        locallyRequestedPause.set(geofs, args[0]);
      }
      return original.apply(this, args);
    },
    references: 1
  };
  try {
    geofs.pause = hook.wrapped;
    pauseMethodHooks.set(geofs, hook);
  } catch {
    return () => void 0;
  }
  return () => releasePauseHook(geofs, hook);
}
const releasePauseHook = (geofs, hook) => {
  hook.references = Math.max(0, hook.references - 1);
  if (hook.references > 0) return;
  if (geofs.pause === hook.wrapped) {
    try {
      geofs.pause = hook.original;
    } catch {
    }
  }
  pauseMethodHooks.delete(geofs);
  locallyRequestedPause.delete(geofs);
};
function isGeoFSPaused(geofs = unsafeWindow.geofs) {
  if (!geofs || typeof geofs !== "object" && typeof geofs !== "function") {
    return false;
  }
  if (typeof geofs.pause === "boolean") return geofs.pause;
  const locallyObserved = locallyRequestedPause.get(geofs);
  if (locallyObserved !== void 0) return locallyObserved;
  if (typeof geofs.paused === "boolean") return geofs.paused;
  if (typeof geofs.isPaused === "boolean") return geofs.isPaused;
  if (typeof geofs.isPaused === "function") {
    try {
      return Boolean(geofs.isPaused());
    } catch {
    }
  }
  return false;
}
function setGeoFSPaused(geofs, paused) {
  var _a;
  if (!geofs || typeof geofs !== "object" && typeof geofs !== "function") {
    return false;
  }
  try {
    if (typeof geofs.pause === "function") {
      geofs.pause(paused);
    } else if (typeof geofs.pause === "boolean") {
      geofs.pause = paused;
    } else if (typeof geofs.setPaused === "function") {
      geofs.setPaused(paused);
    } else if (typeof ((_a = geofs.api) == null ? void 0 : _a.pause) === "function") {
      geofs.api.pause(paused);
    } else {
      return false;
    }
    locallyRequestedPause.set(geofs, paused);
    return true;
  } catch {
    return false;
  }
}
const log$B = Logger.create("GeoFSAdapter");
const AIRCRAFT_CHECK_INTERVAL_MS = 1e3;
const FLIGHT_TICK_RETRY_MS = 500;
const MAX_FLIGHT_TICK_RETRIES = 20;
class GeoFSAdapter {
  constructor(eventBus) {
    __publicField(this, "eventBus");
    __publicField(this, "lastAircraftId", null);
    __publicField(this, "aircraftCheckTimer", null);
    __publicField(this, "readyPollTimer", null);
    __publicField(this, "flightTickRetryTimer", null);
    __publicField(this, "flightTickRetryCount", 0);
    __publicField(this, "frameCallbackHandle", null);
    __publicField(this, "frameCallbackApi", null);
    __publicField(this, "frameCallbackRegistered", false);
    __publicField(this, "isHooked", false);
    __publicField(this, "isDestroyed", false);
    __publicField(this, "readyCallbackInvoked", false);
    __publicField(this, "lifecycleGeneration", 0);
    __publicField(this, "originalFlightTick", null);
    __publicField(this, "flightTickOwner", null);
    __publicField(this, "wrappedFlightTick", null);
    __publicField(this, "pauseObserverDisposer", null);
    this.eventBus = eventBus;
  }
  /**
   * Start listening to GeoFS lifecycle/flight APIs. Startup may arrive either
   * before or after this userscript, so both event registration and state
   * polling are used.
   */
  init() {
    if (this.isHooked) return;
    this.isHooked = true;
    this.isDestroyed = false;
    this.readyCallbackInvoked = false;
    const generation = ++this.lifecycleGeneration;
    this.waitForGeoFSReady(() => {
      if (this.isDestroyed || generation !== this.lifecycleGeneration) return;
      this.pauseObserverDisposer = observeGeoFSPause(unsafeWindow.geofs);
      this.setupAircraftMonitoring();
      this.setupFlightTickHook();
      this.setupFrameCallback();
      this.eventBus.emit("geofs:ready", void 0);
      log$B.info("GeoFS Adapter initialized and connected");
    }, generation);
  }
  waitForGeoFSReady(callback, generation) {
    const complete = (fromStartupEvent = false) => {
      var _a;
      if (this.isDestroyed || generation !== this.lifecycleGeneration || this.readyCallbackInvoked) {
        return;
      }
      const geofs = unsafeWindow.geofs;
      if (!fromStartupEvent && !((geofs == null ? void 0 : geofs.isReady) || ((_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance))) {
        return;
      }
      this.readyCallbackInvoked = true;
      if (this.readyPollTimer !== null) {
        window.clearInterval(this.readyPollTimer);
        this.readyPollTimer = null;
      }
      callback();
    };
    complete();
    if (this.readyCallbackInvoked) return;
    this.readyPollTimer = window.setInterval(() => complete(), 500);
    const executeOnEventDone = unsafeWindow.executeOnEventDone;
    if (typeof executeOnEventDone === "function") {
      try {
        executeOnEventDone("geofsStarted", () => complete(true));
      } catch (error) {
        log$B.warn("Could not subscribe to geofsStarted; polling GeoFS readiness instead.", error);
      }
    }
  }
  setupAircraftMonitoring() {
    if (this.aircraftCheckTimer !== null || this.isDestroyed) return;
    const checkAircraft = () => {
      var _a, _b, _c, _d;
      if (this.isDestroyed) return;
      const geofs = unsafeWindow.geofs;
      const currentInstance = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
      const currentId = currentInstance == null ? void 0 : currentInstance.id;
      if (currentInstance && currentId !== void 0 && currentId !== this.lastAircraftId) {
        this.lastAircraftId = currentId;
        const massKg = ((_b = currentInstance.definition) == null ? void 0 : _b.mass) || 1500;
        const name = ((_c = currentInstance.aircraftRecord) == null ? void 0 : _c.name) || ((_d = currentInstance.definition) == null ? void 0 : _d.name) || "Unknown Aircraft";
        log$B.info(`Aircraft changed to: ${name} (ID: ${currentId}, Mass: ${massKg}kg)`);
        this.eventBus.emit("aircraft:changed", {
          id: currentId,
          name,
          definition: currentInstance.definition || {},
          engines: currentInstance.engines || [],
          massKg
        });
      }
    };
    checkAircraft();
    this.aircraftCheckTimer = window.setInterval(
      checkAircraft,
      AIRCRAFT_CHECK_INTERVAL_MS
    );
  }
  setupFlightTickHook() {
    if (this.isDestroyed || this.originalFlightTick) return;
    const flight = unsafeWindow.flight;
    if (!flight || typeof flight.tick !== "function") {
      if (this.flightTickRetryCount >= MAX_FLIGHT_TICK_RETRIES) {
        log$B.warn(
          `GeoFS flight.tick was not available after ${MAX_FLIGHT_TICK_RETRIES} retries; flight telemetry is unavailable.`
        );
        return;
      }
      this.flightTickRetryCount += 1;
      this.flightTickRetryTimer = window.setTimeout(() => {
        this.flightTickRetryTimer = null;
        this.setupFlightTickHook();
      }, FLIGHT_TICK_RETRY_MS);
      return;
    }
    const original = flight.tick;
    this.originalFlightTick = original;
    this.flightTickOwner = flight;
    const adapter = this;
    this.wrappedFlightTick = function(...args) {
      const result = original.apply(this, args);
      adapter.emitFlightTick(args[0]);
      return result;
    };
    flight.tick = this.wrappedFlightTick;
    log$B.debug("Hooked into GeoFS flight.tick");
  }
  emitFlightTick(deltaTimeArg) {
    var _a, _b;
    if (this.isDestroyed) return;
    const geofs = unsafeWindow.geofs;
    if (!geofs || isGeoFSPaused(geofs)) return;
    const instance = (_a = geofs.aircraft) == null ? void 0 : _a.instance;
    if (!instance) return;
    const animation = ((_b = geofs.animation) == null ? void 0 : _b.values) || {};
    const lla = Array.isArray(instance.llaLocation) ? instance.llaLocation : [0, 0, 0];
    const deltaTime = Number(deltaTimeArg);
    const accelerationZ = Number(animation.accZ);
    this.eventBus.emit("flight:tick", {
      deltaTime: Number.isFinite(deltaTime) && deltaTime > 0 ? deltaTime : 0.016,
      kias: Number(animation.kias) || 0,
      altitudeFt: animation.altitude !== void 0 ? (Number(animation.altitude) || 0) * 3.28084 : (Number(lla[2]) || 0) * 3.28084,
      verticalSpeedFpm: Number(animation.verticalSpeed) || 0,
      gForce: Number.isFinite(accelerationZ) ? Math.abs(accelerationZ / 9.8) : 1,
      groundContact: instance.groundContact === true,
      lla: [Number(lla[0]) || 0, Number(lla[1]) || 0, Number(lla[2]) || 0]
    });
  }
  setupFrameCallback() {
    var _a;
    if (this.isDestroyed || this.frameCallbackRegistered) return;
    const api = (_a = unsafeWindow.geofs) == null ? void 0 : _a.api;
    if (typeof (api == null ? void 0 : api.addFrameCallback) !== "function") return;
    try {
      this.frameCallbackHandle = api.addFrameCallback(() => {
        if (!this.isDestroyed) this.eventBus.emit("flight:frame", void 0);
      }, "efiCoreFrame");
      this.frameCallbackApi = api;
      this.frameCallbackRegistered = true;
      log$B.debug("Registered GeoFS frame callback");
    } catch (error) {
      log$B.warn("Could not register GeoFS frame callback.", error);
    }
  }
  destroy() {
    var _a, _b;
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.isHooked = false;
    this.lifecycleGeneration += 1;
    if (this.readyPollTimer !== null) {
      window.clearInterval(this.readyPollTimer);
      this.readyPollTimer = null;
    }
    if (this.aircraftCheckTimer !== null) {
      window.clearInterval(this.aircraftCheckTimer);
      this.aircraftCheckTimer = null;
    }
    if (this.flightTickRetryTimer !== null) {
      window.clearTimeout(this.flightTickRetryTimer);
      this.flightTickRetryTimer = null;
    }
    if (this.frameCallbackRegistered && typeof ((_a = this.frameCallbackApi) == null ? void 0 : _a.removeFrameCallback) === "function") {
      try {
        this.frameCallbackApi.removeFrameCallback(this.frameCallbackHandle);
      } catch (error) {
        log$B.warn("Could not remove GeoFS frame callback.", error);
      }
    }
    this.frameCallbackHandle = null;
    this.frameCallbackApi = null;
    this.frameCallbackRegistered = false;
    (_b = this.pauseObserverDisposer) == null ? void 0 : _b.call(this);
    this.pauseObserverDisposer = null;
    if (this.flightTickOwner && this.wrappedFlightTick && this.originalFlightTick && this.flightTickOwner.tick === this.wrappedFlightTick) {
      this.flightTickOwner.tick = this.originalFlightTick;
    }
    this.originalFlightTick = null;
    this.flightTickOwner = null;
    this.wrappedFlightTick = null;
    this.flightTickRetryCount = 0;
    this.lastAircraftId = null;
    log$B.info("GeoFS Adapter destroyed");
  }
}
const log$A = Logger.create("ModuleRunner");
class ModuleRunner {
  constructor(core2, eventBus, ui) {
    __publicField(this, "modules", /* @__PURE__ */ new Map());
    __publicField(this, "enabledStates", /* @__PURE__ */ new Map());
    __publicField(this, "core");
    __publicField(this, "eventBus");
    __publicField(this, "ui");
    this.core = core2;
    this.eventBus = eventBus;
    this.ui = ui;
  }
  register(module) {
    if (this.modules.has(module.id)) {
      log$A.warn(`Module "${module.id}" is already registered. Overwriting.`);
    }
    this.modules.set(module.id, module);
    log$A.info(`Registered module: ${module.name} (v${module.version}) [${module.id}]`);
    this.eventBus.emit("module:registered", {
      moduleId: module.id,
      name: module.name
    });
  }
  get(id) {
    return this.modules.get(id);
  }
  getAll() {
    return Array.from(this.modules.values());
  }
  isEnabled(id) {
    return this.enabledStates.get(id) ?? false;
  }
  getStorageKey(moduleId) {
    return `module_enabled_${moduleId}`;
  }
  async initAll() {
    log$A.info(`Initializing ${this.modules.size} modules...`);
    for (const [id, module] of this.modules) {
      try {
        await module.init(this.core);
        const storageKey = this.getStorageKey(id);
        const saved = await Storage.get(storageKey);
        const shouldEnable = typeof saved === "boolean" ? saved : module.defaultEnabled ?? true;
        if (shouldEnable) {
          await this.enable(id);
        } else {
          this.enabledStates.set(id, false);
          log$A.debug(`Module "${id}" initialized (disabled)`);
        }
      } catch (error) {
        log$A.error(`Failed to initialize module "${id}":`, error);
        this.eventBus.emit("module:error", { moduleId: id, error });
      }
    }
    log$A.info("All modules initialized.");
  }
  getDependents(moduleId) {
    return this.getAll().filter((m) => m.requires && m.requires.includes(moduleId));
  }
  checkRequirementsMet(moduleId) {
    const module = this.modules.get(moduleId);
    if (!module || !module.requires || module.requires.length === 0) return true;
    return module.requires.every((reqId) => this.isEnabled(reqId));
  }
  async enable(id) {
    const module = this.modules.get(id);
    if (!module) {
      log$A.error(`Cannot enable unknown module "${id}"`);
      return false;
    }
    if (module.requires && module.requires.length > 0) {
      for (const reqId of module.requires) {
        if (!this.isEnabled(reqId)) {
          const reqModule = this.modules.get(reqId);
          const reqName = (reqModule == null ? void 0 : reqModule.name) || reqId;
          log$A.info(`Module "${module.name}" requires "${reqName}". Auto-enabling prerequisite...`);
          const reqSuccess = await this.enable(reqId);
          if (!reqSuccess) {
            log$A.error(`Cannot enable "${module.name}": required prerequisite "${reqName}" failed to activate.`);
            return false;
          }
        }
      }
    }
    try {
      await module.enable();
      this.enabledStates.set(id, true);
      Storage.write(this.getStorageKey(id), true);
      if (module.getTabDefinition) {
        const tab = module.getTabDefinition();
        if (tab) {
          this.ui.registerTab(tab);
        }
      }
      this.eventBus.emit("module:enabled", { moduleId: id });
      log$A.info(`Enabled module: ${module.name} [${id}]`);
      const dependents = this.getDependents(id);
      for (const dep of dependents) {
        if (!this.isEnabled(dep.id)) {
          const savedPref = await Storage.get(this.getStorageKey(dep.id));
          const shouldEnable = typeof savedPref === "boolean" ? savedPref : dep.defaultEnabled ?? true;
          if (shouldEnable && this.checkRequirementsMet(dep.id)) {
            log$A.info(`Auto-restoring dependent module "${dep.name}" as requirement "${module.name}" became active`);
            await this.enable(dep.id);
          }
        }
      }
      return true;
    } catch (error) {
      log$A.error(`Failed to enable module "${id}":`, error);
      this.eventBus.emit("module:error", { moduleId: id, error });
      return false;
    }
  }
  async disable(id) {
    const module = this.modules.get(id);
    if (!module) {
      log$A.error(`Cannot disable unknown module "${id}"`);
      return false;
    }
    const dependents = this.getDependents(id);
    for (const dep of dependents) {
      if (this.isEnabled(dep.id)) {
        log$A.warn(`Deactivating dependent module "${dep.name}" because parent "${module.name}" is being disabled.`);
        await this.disable(dep.id);
        Notify.warning(`"${dep.name}" was deactivated because "${module.name}" was disabled.`, "Module Dependency");
      }
    }
    try {
      await module.disable();
      this.enabledStates.set(id, false);
      Storage.write(this.getStorageKey(id), false);
      if (module.getTabDefinition) {
        const tab = module.getTabDefinition();
        if (tab) {
          this.ui.unregisterTab(tab.id);
        }
      }
      this.eventBus.emit("module:disabled", { moduleId: id });
      log$A.info(`Disabled module: ${module.name} [${id}]`);
      return true;
    } catch (error) {
      log$A.error(`Failed to disable module "${id}":`, error);
      this.eventBus.emit("module:error", { moduleId: id, error });
      return false;
    }
  }
  async toggle(id) {
    if (this.isEnabled(id)) {
      await this.disable(id);
    } else {
      await this.enable(id);
    }
    return this.isEnabled(id);
  }
}
const log$z = Logger.create("UIRegistry");
class UIRegistry {
  constructor() {
    __publicField(this, "tabs", /* @__PURE__ */ new Map());
    __publicField(this, "reloadListeners", /* @__PURE__ */ new Set());
  }
  registerTab(tab) {
    this.tabs.set(tab.id, tab);
    log$z.debug(`Registered UI tab: ${tab.id} ("${tab.title}")`);
    this.requestReload();
  }
  unregisterTab(id) {
    if (this.tabs.delete(id)) {
      log$z.debug(`Unregistered UI tab: ${id}`);
      this.requestReload();
    }
  }
  getTabs() {
    return Array.from(this.tabs.values()).sort((a, b) => (a.order ?? 50) - (b.order ?? 50));
  }
  requestReload() {
    log$z.debug("UI reload requested");
    for (const callback of this.reloadListeners) {
      try {
        callback();
      } catch (e) {
        log$z.error("Error in UI reload listener:", e);
      }
    }
  }
  onReloadRequested(callback) {
    this.reloadListeners.add(callback);
    return () => {
      this.reloadListeners.delete(callback);
    };
  }
  clear() {
    this.tabs.clear();
    this.reloadListeners.clear();
  }
}
const log$y = Logger.create("CoreEngine");
const _CoreEngine = class _CoreEngine {
  constructor() {
    __publicField(this, "version");
    __publicField(this, "eventBus");
    __publicField(this, "modules");
    __publicField(this, "ui");
    __publicField(this, "geoFSAdapter");
    __publicField(this, "isStarted", false);
    var _a, _b;
    this.version = typeof GM !== "undefined" && ((_b = (_a = GM.info) == null ? void 0 : _a.script) == null ? void 0 : _b.version) ? GM.info.script.version : "0.8.1";
    this.eventBus = new EventBus();
    this.ui = new UIRegistry();
    this.modules = new ModuleRunner(this, this.eventBus, this.ui);
    this.geoFSAdapter = new GeoFSAdapter(this.eventBus);
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new _CoreEngine();
    }
    return this._instance;
  }
  async start() {
    if (this.isStarted) return;
    this.isStarted = true;
    log$y.info(`Booting Core Engine v${this.version}...`);
    unsafeWindow.__efiCore = this;
    Storage.config(this.version, { prefix: "geofs_efi_" });
    this.geoFSAdapter.init();
    await this.modules.initAll();
    log$y.info("Core Engine started successfully!");
  }
  reload() {
    log$y.info("Reloading Core Engine...");
    this.ui.requestReload();
    this.eventBus.emit("ui:reload", void 0);
  }
};
__publicField(_CoreEngine, "_instance", null);
let CoreEngine = _CoreEngine;
const core = CoreEngine.instance;
const Groups = () => {
  const tabs = core.ui.getTabs();
  return tabs.map((tab) => ({
    name: tab.id,
    title: tab.title,
    icon: tab.icon,
    className: tab.className || "bg-gray-300/50 dark:bg-gray-900/70",
    resource: createResource(tab.render),
    reference: null,
    onReset: tab.onReset
  }));
};
var _tmpl$$N = /* @__PURE__ */ template(`<svg class="w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform duration-300 ease-in-out group-open:rotate-180"xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d="M6 9l6 6 6-6">`);
const GroupRotation = () => _tmpl$$N();
var _tmpl$$M = /* @__PURE__ */ template(`<svg class="flex-shrink-0 size-3.5"xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"stroke-linecap=round stroke-linejoin=round data-darkreader-inline-stroke style=--darkreader-inline-stroke:currentColor;><path d="M5 12h14"></path><path d="M12 5v14">`);
const Plus = (props) => (() => {
  var _el$ = _tmpl$$M();
  createRenderEffect((_p$) => {
    var _v$ = props.fill || "currentColor", _v$2 = props.stroke || "currentColor", _v$3 = props["stroke-width"] || 2;
    _v$ !== _p$.e && setAttribute(_el$, "fill", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "stroke", _p$.t = _v$2);
    _v$3 !== _p$.a && setAttribute(_el$, "stroke-width", _p$.a = _v$3);
    return _p$;
  }, {
    e: void 0,
    t: void 0,
    a: void 0
  });
  return _el$;
})();
var _tmpl$$L = /* @__PURE__ */ template(`<svg class="flex-shrink-0 size-3.5"xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"stroke-linecap=round stroke-linejoin=round data-darkreader-inline-stroke style=--darkreader-inline-stroke:currentColor;><path d="M5 12h14">`);
const Minus = (props) => (() => {
  var _el$ = _tmpl$$L();
  createRenderEffect((_p$) => {
    var _v$ = props.fill || "currentColor", _v$2 = props.stroke || "currentColor", _v$3 = props["stroke-width"] || 2;
    _v$ !== _p$.e && setAttribute(_el$, "fill", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "stroke", _p$.t = _v$2);
    _v$3 !== _p$.a && setAttribute(_el$, "stroke-width", _p$.a = _v$3);
    return _p$;
  }, {
    e: void 0,
    t: void 0,
    a: void 0
  });
  return _el$;
})();
var _tmpl$$K = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"fill=none stroke-linecap=round stroke-linejoin=round><path d="M6 9l6 6 6-6">`);
const ExpandMore = (props) => (() => {
  var _el$ = _tmpl$$K();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5", _v$2 = props.stroke || "currentColor", _v$3 = props["stroke-width"] || 2;
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "stroke", _p$.t = _v$2);
    _v$3 !== _p$.a && setAttribute(_el$, "stroke-width", _p$.a = _v$3);
    return _p$;
  }, {
    e: void 0,
    t: void 0,
    a: void 0
  });
  return _el$;
})();
var _tmpl$$J = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.99L19.53 19H4.47L12 5.99zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z">`);
const Warning = (props) => (() => {
  var _el$ = _tmpl$$J();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$I = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"><path d="M12 5.99L19.53 19H4.47L12 5.99M12 2L1 21h22L12 2z"></path><path d="M11 10h2v5h-2zm0 6h2v2h-2z">`);
const WarningAmber = (props) => (() => {
  var _el$ = _tmpl$$I();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$H = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8-1.41-1.42z">`);
const CheckCircle = (props) => (() => {
  var _el$ = _tmpl$$H();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$G = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z">`);
const DescriptionIcon = (props) => (() => {
  var _el$ = _tmpl$$G();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5 mr-2", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$F = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z">`);
const TuneIcon = (props) => (() => {
  var _el$ = _tmpl$$F();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5 mr-2", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$E = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 0 24 24"><path d="M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5zm6 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z">`);
const LocalGasStation = (props) => (() => {
  var _el$ = _tmpl$$E();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5 mr-2", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$D = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg width=24 height=24 viewBox="0 -960 960 960"><path d="M120-120q-33 0-56.5-23.5T40-200v-200q0-33 23.5-56.5T120-480v-171q-18-11-29-28.5T80-720v-40q0-33 23.5-56.5T160-840h200q33 0 56.5 23.5T440-760v40q0 23-11 40.5T400-651v171h160v-171q-18-11-29-28.5T520-720v-40q0-33 23.5-56.5T600-840h200q33 0 56.5 23.5T880-760v40q0 23-11 40.5T840-651v171q33 0 56.5 23.5T920-400v200q0 33-23.5 56.5T840-120H120Zm480-600h200v-40H600v40Zm-440 0h200v-40H160v40Zm480 240h120v-160H640v160Zm-440 0h120v-160H200v160Zm-80 280h720v-200H120v200Zm40-520v-40 40Zm440 0v-40 40ZM120-200v-200 200Z">`);
const EngineIcon = (props) => (() => {
  var _el$ = _tmpl$$D();
  createRenderEffect((_p$) => {
    var _v$ = props.class || "w-5 h-5 mr-2", _v$2 = props.fill || "currentColor";
    _v$ !== _p$.e && setAttribute(_el$, "class", _p$.e = _v$);
    _v$2 !== _p$.t && setAttribute(_el$, "fill", _p$.t = _v$2);
    return _p$;
  }, {
    e: void 0,
    t: void 0
  });
  return _el$;
})();
var _tmpl$$C = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg height=20px viewBox="0 -960 960 960"width=20px fill=currentColor><path d="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z">`);
const Refresh = (props) => {
  return (() => {
    var _el$ = _tmpl$$C();
    spread(_el$, mergeProps({
      get ["class"]() {
        return props.class || "";
      }
    }, props), true, true);
    return _el$;
  })();
};
var _tmpl$$B = /* @__PURE__ */ template(`<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24"fill=currentColor><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z">`);
const FlightIcon = (props) => (() => {
  var _el$ = _tmpl$$B();
  spread(_el$, mergeProps({
    get ["class"]() {
      return `w-5 h-5 mr-2 inline-block ${(props == null ? void 0 : props.class) || ""}`;
    }
  }, props), true, true);
  return _el$;
})();
var _tmpl$$A = /* @__PURE__ */ template(`<button type=button class="p-1 rounded-full hover:bg-gray-400/50 dark:hover:bg-gray-700/50 transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"title=Reset>`), _tmpl$2$d = /* @__PURE__ */ template(`<summary class="flex items-center justify-between text-lg font-bold text-gray-900 dark:text-white cursor-pointer list-none outline-none select-none [&amp;::-webkit-details-marker]:hidden"><div class="flex items-center"></div><div class="flex items-center gap-2">`), _tmpl$3$c = /* @__PURE__ */ template(`<span>Loading...`), _tmpl$4$a = /* @__PURE__ */ template(`<span>Error: `), _tmpl$5$9 = /* @__PURE__ */ template(`<div><ul class="flex flex-col gap-4">`), _tmpl$6$9 = /* @__PURE__ */ template(`<div> Loading...`), _tmpl$7$9 = /* @__PURE__ */ template(`<details class="group space-y-2"open>`);
const log$x = Logger.create("Group");
const Summary = (props) => {
  const handleReset = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (props.onReset && typeof props.onReset === "function") {
      props.onReset();
    }
  };
  return (() => {
    var _el$ = _tmpl$2$d(), _el$2 = _el$.firstChild, _el$3 = _el$2.nextSibling;
    insert(_el$2, (() => {
      var _c$ = memo(() => !!props.icon);
      return () => _c$() && createComponent(Dynamic, {
        get component() {
          return props.icon;
        }
      });
    })(), null);
    insert(_el$2, () => props.title, null);
    insert(_el$3, createComponent(Show, {
      get when() {
        return props.onReset;
      },
      get children() {
        var _el$4 = _tmpl$$A();
        _el$4.$$click = handleReset;
        insert(_el$4, createComponent(Refresh, {
          "class": "w-5 h-5"
        }));
        return _el$4;
      }
    }), null);
    insert(_el$3, createComponent(GroupRotation, {}), null);
    return _el$;
  })();
};
const Article = (props) => {
  return (() => {
    var _el$5 = _tmpl$5$9(), _el$6 = _el$5.firstChild;
    var _ref$ = props.reference;
    typeof _ref$ === "function" ? use(_ref$, _el$6) : props.reference = _el$6;
    insert(_el$6, createComponent(Suspense, {
      get fallback() {
        return (() => {
          var _el$10 = _tmpl$6$9(), _el$11 = _el$10.firstChild;
          insert(_el$10, () => props.title, _el$11);
          return _el$10;
        })();
      },
      get children() {
        return createComponent(Switch, {
          get children() {
            return [createComponent(Match, {
              get when() {
                var _a;
                return (_a = props.resource) == null ? void 0 : _a.loading;
              },
              get children() {
                return _tmpl$3$c();
              }
            }), createComponent(Match, {
              get when() {
                var _a;
                return (_a = props.resource) == null ? void 0 : _a.error;
              },
              get children() {
                var _el$8 = _tmpl$4$a();
                _el$8.firstChild;
                insert(_el$8, () => props.resource.error, null);
                return _el$8;
              }
            }), createComponent(Match, {
              get when() {
                return props.resource();
              },
              get children() {
                return createComponent(Show, {
                  get when() {
                    return Array.isArray(props.resource());
                  },
                  get fallback() {
                    return props.resource();
                  },
                  get children() {
                    return createComponent(For, {
                      get each() {
                        return props.resource();
                      },
                      children: (i) => i
                    });
                  }
                });
              }
            })];
          }
        });
      }
    }));
    createRenderEffect(() => className(_el$5, `p-4 rounded-lg space-y-4 ${props.className || "bg-gray-300/50 dark:bg-gray-900/70"}`));
    return _el$5;
  })();
};
const Details = (props) => {
  return (() => {
    var _el$12 = _tmpl$7$9();
    insert(_el$12, createComponent(Summary, props), null);
    insert(_el$12, createComponent(Article, props), null);
    return _el$12;
  })();
};
const Group = (props) => {
  try {
    if (!props.name || !props.resource) {
      throw new Error("Group component requires a name and resource prop.");
    }
    if (typeof props.resource !== "function") {
      throw new Error("Group component resource prop must be an function.");
    }
    let {
      name,
      resource
    } = props;
    let icon = props.icon || true;
    let title = props.title || name;
    let reference = props.reference || null;
    let className2 = props.className;
    let onReset = props.onReset || null;
    return createComponent(Details, {
      name,
      title,
      resource,
      icon,
      reference,
      className: className2,
      onReset
    });
  } catch (e) {
    log$x.error("Group validation failed:", e);
    return null;
  }
};
delegateEvents(["click"]);
function getAssistantMountPoints() {
  return {
    left: document.querySelector(".geofs-ui-left"),
    bottom: document.querySelector(".geofs-ui-bottom")
  };
}
var _tmpl$$z = /* @__PURE__ */ template(`<ul class="geofs-list geofs-toggle-panel geofs-efi-list bg-gray-200/80 dark:bg-black/70 backdrop-blur-md shadow-2xl overflow-y-auto font-sans text-gray-800 dark:text-gray-300 p-4 space-y-6"data-noblur=true data-onshow={geofs.initializePreferencesPanel()} data-onhide={geofs.savePreferencesPanel()}>`), _tmpl$2$c = /* @__PURE__ */ template(`<button class="mdl-button mdl-js-button geofs-f-standard-ui"id=geofs-efi-button tabindex=0 data-upgraded=,MaterialButton data-toggle-panel=.geofs-efi-list data-tooltip-classname=mdl-tooltip--top title="Experimental Flight Interface">CONFIG`);
const log$w = Logger.create("Assistant");
let reloadUICallback = null;
const reloadUI = () => {
  log$w.debug("External reload UI called");
  if (reloadUICallback) {
    reloadUICallback();
  } else {
    core.ui.requestReload();
  }
};
const MenuComponent = () => {
  return createComponent(GroupsList, {});
};
const GroupsList = () => {
  const groups2 = Groups();
  onMount(() => {
    log$w.debug("GroupsList mounted with groups:", groups2.length);
    if (!flightAssistant.refs) {
      flightAssistant.refs = {};
    }
    for (let i = 0; i < groups2.length; i++) {
      let {
        name,
        reference
      } = groups2[i];
      flightAssistant.refs[name] = reference;
    }
  });
  onCleanup(() => {
    log$w.debug("GroupsList cleanup");
  });
  return createComponent(For, {
    each: groups2,
    children: (group) => {
      return createComponent(Group, {
        get name() {
          return group.name;
        },
        get title() {
          return group.title;
        },
        get icon() {
          return group.icon;
        },
        get className() {
          return group.className;
        },
        get resource() {
          return group.resource[0];
        },
        get reference() {
          return group.reference;
        },
        get onReset() {
          return group.onReset;
        }
      });
    }
  });
};
const ContainerComponent = () => {
  let ref;
  const [renderKey, setRenderKey] = createSignal(0);
  const forceReload = () => {
    log$w.debug("Force reloading UI...");
    if (ref) {
      ref.innerHTML = "";
      setRenderKey((prev) => prev + 1);
      render(() => createComponent(MenuComponent, {}), ref);
      log$w.debug("UI reloaded with key:", renderKey());
    }
  };
  onMount(() => {
    if (!flightAssistant.refs) flightAssistant.refs = {};
    flightAssistant.refs.container = ref;
    reloadUICallback = forceReload;
    const unbind = core.ui.onReloadRequested(forceReload);
    onCleanup(() => {
      unbind();
    });
    log$w.debug("Reload callback registered with CoreEngine");
  });
  onCleanup(() => {
    if (flightAssistant.refs) flightAssistant.refs.container = null;
    reloadUICallback = null;
  });
  return (() => {
    var _el$ = _tmpl$$z();
    var _ref$ = ref;
    typeof _ref$ === "function" ? use(_ref$, _el$) : ref = _el$;
    insert(_el$, createComponent(MenuComponent, {}));
    return _el$;
  })();
};
const ButtonComponent = () => {
  let ref;
  onMount(() => {
    if (!flightAssistant.refs) flightAssistant.refs = {};
    flightAssistant.refs.button = ref;
  });
  onCleanup(() => {
    if (flightAssistant.refs) flightAssistant.refs.button = null;
  });
  return (() => {
    var _el$2 = _tmpl$2$c();
    var _ref$2 = ref;
    typeof _ref$2 === "function" ? use(_ref$2, _el$2) : ref = _el$2;
    return _el$2;
  })();
};
const Container = () => {
  const mountPoint = getAssistantMountPoints().left;
  if (!mountPoint) {
    throw new Error("GeoFS left UI mount point (.geofs-ui-left) was not found.");
  }
  return render(() => createComponent(ContainerComponent, {}), mountPoint);
};
const Button = () => {
  const mountPoint = getAssistantMountPoints().bottom;
  if (!mountPoint) {
    throw new Error("GeoFS bottom UI mount point (.geofs-ui-bottom) was not found.");
  }
  return render(() => createComponent(ButtonComponent, {}), mountPoint);
};
const Toaster = () => createComponent(Portal, {
  get mount() {
    return document.body;
  },
  get children() {
    return createComponent(Toaster$1, {
      position: "top-right",
      gap: 8,
      expand: false,
      richColors: true
    });
  }
});
var _tmpl$$y = /* @__PURE__ */ template(`<div class="fixed inset-0 bg-black/75 backdrop-blur-md pointer-events-auto transition-opacity">`), _tmpl$2$b = /* @__PURE__ */ template(`<span class=text-2xl>`), _tmpl$3$b = /* @__PURE__ */ template(`<h3 class="text-lg font-bold text-white tracking-wide">`), _tmpl$4$9 = /* @__PURE__ */ template(`<div class="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-950/80"><div class="flex items-center gap-3"></div><button type=button class="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors">✕`), _tmpl$5$8 = /* @__PURE__ */ template(`<div class="flex items-center justify-end gap-3 px-6 py-4 bg-gray-950/80 border-t border-gray-800">`), _tmpl$6$8 = /* @__PURE__ */ template(`<div class="flex items-center justify-end px-6 py-4 bg-gray-950/80 border-t border-gray-800"><button type=button>Dismiss`), _tmpl$7$8 = /* @__PURE__ */ template(`<div><div><div class="px-6 py-5 overflow-y-auto flex-1 font-sans"><div>`), _tmpl$8$7 = /* @__PURE__ */ template(`<button type=button>`);
class ModalManagerImpl {
  constructor() {
    __publicField(this, "isOpenSignal");
    __publicField(this, "setIsOpen");
    __publicField(this, "propsSignal");
    __publicField(this, "setProps");
    const [isOpen, setIsOpen] = createSignal(false);
    const [props, setProps] = createSignal(null);
    this.isOpenSignal = isOpen;
    this.setIsOpen = setIsOpen;
    this.propsSignal = props;
    this.setProps = setProps;
  }
  show(props) {
    const finalProps = {
      type: "default",
      position: "center",
      overlay: true,
      width: "max-w-4xl",
      ...props
    };
    this.setProps(finalProps);
    this.setIsOpen(true);
    if (finalProps.duration && finalProps.duration > 0) {
      setTimeout(() => {
        if (this.propsSignal() === finalProps) {
          this.hide();
        }
      }, finalProps.duration);
    }
  }
  hide() {
    this.setIsOpen(false);
    setTimeout(() => this.setProps(null), 300);
  }
  destroy() {
    this.hide();
  }
}
const ModalContainer = (p) => {
  onMount(() => {
    const handleEscape = (e) => {
      var _a;
      if (e.key === "Escape" && p.isOpen && ((_a = p.props) == null ? void 0 : _a.overlay)) {
        p.onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    onCleanup(() => document.removeEventListener("keydown", handleEscape));
  });
  return createComponent(Show, {
    get when() {
      return p.props;
    },
    children: (propsData2) => {
      const props = propsData2();
      const getTypeClasses = () => {
        switch (props.type) {
          case "success":
            return "border-emerald-500/50 bg-gray-900/95 text-emerald-100";
          case "error":
            return "border-rose-500/50 bg-gray-900/95 text-rose-100";
          case "warning":
            return "border-amber-500/50 bg-gray-900/95 text-amber-100";
          case "info":
            return "border-blue-500/50 bg-gray-900/95 text-blue-100";
          default:
            return "border-gray-700/80 bg-gray-900/95 text-gray-100";
        }
      };
      const getWidthClasses = () => {
        if (props.width === "full" || props.width === "max-w-5xl") {
          return "w-[94vw] max-w-5xl max-h-[88vh] h-[88vh]";
        } else if (props.width === "max-w-4xl") {
          return "w-[90vw] max-w-4xl max-h-[85vh]";
        } else if (props.width === "max-w-2xl") {
          return "w-[90vw] max-w-2xl max-h-[85vh]";
        }
        return `${props.width || "max-w-lg"} w-full max-h-[85vh]`;
      };
      const getPositionClasses = () => {
        switch (props.position) {
          case "top":
            return "items-start pt-16 justify-center";
          case "bottom":
            return "items-end pb-16 justify-center";
          case "top-right":
            return "items-start pt-16 justify-end pr-8";
          case "bottom-right":
            return "items-end pb-16 justify-end pr-8";
          case "center":
          default:
            return "items-center justify-center";
        }
      };
      const getButtonStyle = (style2) => {
        switch (style2) {
          case "primary":
            return "bg-blue-600 hover:bg-blue-500 text-white border-transparent shadow";
          case "danger":
            return "bg-rose-600 hover:bg-rose-500 text-white border-transparent shadow";
          case "ghost":
            return "bg-transparent hover:bg-gray-800 text-gray-300 border-transparent";
          case "secondary":
          default:
            return "bg-gray-800 hover:bg-gray-700 text-gray-200 border-gray-700";
        }
      };
      return (() => {
        var _el$ = _tmpl$7$8(), _el$3 = _el$.firstChild, _el$9 = _el$3.firstChild, _el$10 = _el$9.firstChild;
        insert(_el$, createComponent(Show, {
          get when() {
            return props.overlay;
          },
          get children() {
            var _el$2 = _tmpl$$y();
            addEventListener(_el$2, "click", p.onClose, true);
            return _el$2;
          }
        }), _el$3);
        insert(_el$3, createComponent(Show, {
          get when() {
            return props.title || props.icon;
          },
          get children() {
            var _el$4 = _tmpl$4$9(), _el$5 = _el$4.firstChild, _el$8 = _el$5.nextSibling;
            insert(_el$5, createComponent(Show, {
              get when() {
                return props.icon;
              },
              get children() {
                var _el$6 = _tmpl$2$b();
                createRenderEffect(() => _el$6.innerHTML = props.icon);
                return _el$6;
              }
            }), null);
            insert(_el$5, createComponent(Show, {
              get when() {
                return props.title;
              },
              get children() {
                var _el$7 = _tmpl$3$b();
                insert(_el$7, () => props.title);
                return _el$7;
              }
            }), null);
            addEventListener(_el$8, "click", p.onClose, true);
            return _el$4;
          }
        }), _el$9);
        insert(_el$3, createComponent(Show, {
          get when() {
            return props.buttons && props.buttons.length > 0;
          },
          get children() {
            var _el$11 = _tmpl$5$8();
            insert(_el$11, () => {
              var _a;
              return (_a = props.buttons) == null ? void 0 : _a.map((btn) => (() => {
                var _el$14 = _tmpl$8$7();
                _el$14.$$click = () => {
                  btn.onClick();
                  p.onClose();
                };
                insert(_el$14, () => btn.text);
                createRenderEffect(() => className(_el$14, `px-4 py-2 rounded-xl text-xs font-semibold transition-colors border ${getButtonStyle(btn.style)}`));
                return _el$14;
              })());
            });
            return _el$11;
          }
        }), null);
        insert(_el$3, createComponent(Show, {
          get when() {
            return props.overlay && (!props.buttons || props.buttons.length === 0);
          },
          get children() {
            var _el$12 = _tmpl$6$8(), _el$13 = _el$12.firstChild;
            addEventListener(_el$13, "click", p.onClose, true);
            createRenderEffect(() => className(_el$13, `px-6 py-2 rounded-xl text-xs font-semibold transition-colors border ${getButtonStyle("primary")}`));
            return _el$12;
          }
        }), null);
        createRenderEffect((_p$) => {
          var _v$ = `fixed inset-0 flex ${getPositionClasses()} z-[100000] p-4 pointer-events-none transition-opacity duration-300 ${p.isOpen ? "opacity-100" : "opacity-0"}`, _v$2 = `relative flex flex-col pointer-events-auto backdrop-blur-xl border shadow-2xl rounded-2xl overflow-hidden transform transition-all duration-300 ${getWidthClasses()} ${getTypeClasses()} ${p.isOpen ? "scale-100 translate-y-0" : "scale-95 translate-y-4"}`, _v$3 = typeof props.content === "string" ? props.content : "";
          _v$ !== _p$.e && className(_el$, _p$.e = _v$);
          _v$2 !== _p$.t && className(_el$3, _p$.t = _v$2);
          _v$3 !== _p$.a && (_el$10.innerHTML = _p$.a = _v$3);
          return _p$;
        }, {
          e: void 0,
          t: void 0,
          a: void 0
        });
        return _el$;
      })();
    }
  });
};
const Modal = new ModalManagerImpl();
const ModalUI = () => {
  return createComponent(Portal, {
    get mount() {
      return document.body;
    },
    get children() {
      return createComponent(ModalContainer, {
        get isOpen() {
          return Modal.isOpenSignal();
        },
        get props() {
          return Modal.propsSignal();
        },
        onClose: () => Modal.hide()
      });
    }
  });
};
delegateEvents(["click"]);
function getObjectFromPath(path, safe = true) {
  if (typeof path !== "string") {
    return path;
  }
  const parts = path.split(".");
  let obj = unsafeWindow;
  for (let part of parts) {
    if (obj === null || obj === void 0) {
      if (safe) return null;
      throw new Error(`Path ${path} does not exist`);
    }
    obj = obj[part];
  }
  if (obj === void 0) {
    if (safe) return null;
    throw new Error(`Path ${path} does not exist`);
  }
  return obj;
}
function formatLabel(name) {
  if (!name) return "";
  let s = String(name).replace(/[_-]+/g, " ");
  s = s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
  s = s.split(" ").map((w) => w.length ? w.charAt(0).toUpperCase() + w.slice(1) : "").join(" ");
  return s.trim();
}
const log$v = Logger.create("Reactive");
class Reactive {
  static set cache(value) {
    this._cache = value;
  }
  static get cache() {
    return this._cache;
  }
  static parse(target, propName) {
    if (!target) {
      throw new Error("Target object is invalid or not defined.");
    }
    if (target[propName] === void 0) {
      log$v.debug(`Property ${propName} is undefined on target, initializing.`);
    }
    const originalValue = target[propName];
    const [prop, setProp] = createSignal(originalValue);
    const originalDescriptor = Object.getOwnPropertyDescriptor(target, propName);
    Object.defineProperty(target, propName, {
      get: function() {
        return prop();
      },
      set: function(newValue) {
        setProp(newValue);
        if (originalDescriptor && originalDescriptor.set) {
          originalDescriptor.set.call(this, newValue);
        }
      },
      configurable: true,
      enumerable: true
    });
    this._cache[propName] = true;
    return [prop, setProp];
  }
  static smartParse(target, propName) {
    if (typeof target === "string" && typeof propName === "string") {
      const obj = getObjectFromPath(target, true);
      if (!obj) {
        throw new Error(`Path ${target} does not exist`);
      }
      return this.parse(obj, propName);
    } else if (typeof target === "object" && typeof propName === "string") {
      return this.parse(target, propName);
    } else {
      throw new Error("The target must be a string or an object. The property must be a string.");
    }
  }
  static cleanup() {
    log$v.debug("Starting cleanup, cache size:", Object.keys(this._cache).length);
    this._cache = {};
    log$v.debug("Cleanup completed");
  }
}
__publicField(Reactive, "_cache", {});
const log$u = Logger.create("Props");
class Props {
  static get reactive() {
    return this._reactive;
  }
  static set reactive(value) {
    this._reactive = value;
  }
  static async load(...arr) {
    return await new Promise((resolve, reject) => {
      try {
        if (!arr.length) {
          throw new Error("No props to load");
        }
        if (!Array.isArray(arr)) {
          throw new Error("Props must be an array");
        }
        for (const item of arr[0]) {
          const { name, options: options2 } = item;
          const { source } = options2 || {};
          if ((options2 == null ? void 0 : options2.reactive) && source) {
            if (!source.target || !source.prop) {
              throw new Error("Reactive props require a target and prop");
            }
            try {
              Reactive.smartParse(source.target, source.prop);
            } catch (e) {
              log$u.debug(`Deferred reactive parse for ${name} until aircraft ready`);
            }
          }
          Object.defineProperty(this, name, {
            get: function() {
              return this._data[name];
            },
            set: function(newValue) {
              this._data[name] = newValue;
            },
            configurable: true,
            enumerable: true
          });
          this[name] = {
            allowed: (options2 == null ? void 0 : options2.allowed) || [],
            ignored: (options2 == null ? void 0 : options2.ignored) || [],
            reset: (options2 == null ? void 0 : options2.reset) || false
          };
        }
        resolve(true);
      } catch (e) {
        log$u.error("Failed to load props:", e);
        reject(e);
      }
    });
  }
  static cleanup() {
    log$u.debug("Starting cleanup...");
    Reactive.cleanup();
    const propsToDelete = Object.keys(this._data);
    this._data = {};
    for (const key of propsToDelete) {
      try {
        delete this[key];
      } catch (error) {
        log$u.warn(`Could not delete property ${key}:`, error);
      }
    }
    log$u.debug("Cleanup completed");
  }
}
__publicField(Props, "_reactive", Reactive);
__publicField(Props, "_data", {});
class Aircraft {
  static get instance() {
    var _a, _b;
    return (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
  }
  static refresh() {
  }
  static getAllowed(group) {
    var _a;
    const propsData2 = Props._data;
    const groupName = group === "definition" ? "Definition" : "Engines";
    return ((_a = propsData2[groupName]) == null ? void 0 : _a.allowed) || [];
  }
  static isAllowed(group, itemName) {
    const allowed = this.getAllowed(group);
    return allowed.find((p) => p.name === itemName);
  }
  static definitions() {
    var _a;
    const definitions = (_a = this.instance) == null ? void 0 : _a.definition;
    if (!definitions) return [];
    const response = [];
    for (const [name, value] of Object.entries(definitions)) {
      const allowedItem = this.isAllowed("definition", name);
      if (allowedItem) {
        response.push([name, value, allowedItem.type]);
      }
    }
    return response;
  }
  static engines() {
    var _a;
    const engines = (_a = this.instance) == null ? void 0 : _a.engines;
    if (!engines) return [];
    const response = [];
    for (let i = 0; i < engines.length; i++) {
      const engineProps = [];
      for (const [name, value] of Object.entries(engines[i])) {
        const allowedItem = this.isAllowed("engines", name);
        if (allowedItem) {
          engineProps.push([name, value, allowedItem.type]);
        }
      }
      if (engineProps.length) {
        response.push(engineProps);
      }
    }
    return response;
  }
}
const propsData = [
  {
    name: "Definition",
    options: {
      source: { target: "geofs.aircraft.instance", prop: "definition" },
      reactive: false,
      reset: true,
      allowed: [
        { name: "startupTime", type: "float" },
        { name: "shutdownTime", type: "float" },
        { name: "optionalAnimatedPartTravelTime", type: "float" },
        { name: "airbrakesTravelTime", type: "float" },
        { name: "accessoriesTravelTime", type: "float" },
        { name: "flapsTravelTime", type: "float" },
        { name: "flapsSteps", type: "int" },
        { name: "gearTravelTime", type: "float" },
        { name: "zeroThrustAltitude", type: "int" },
        { name: "zeroRPMAltitude", type: "int" },
        { name: "mass", type: "int" },
        { name: "minRPM", type: "int", comment: "Minimum Engine RPM" },
        { name: "maxRPM", type: "int", comment: "Maximum Engine RPM" },
        { name: "dragFactor", type: "float" }
      ],
      ignored: [
        "object",
        "function",
        "undefined",
        "null",
        "boolean",
        "symbol",
        "array"
      ]
    }
  },
  {
    name: "Icons",
    options: {
      source: {
        target: "geofs.map",
        prop: "icons"
      },
      reactive: true
    }
  },
  {
    name: "Engines",
    options: {
      source: {
        target: "geofs.aircraft.instance",
        prop: "engines"
      },
      reactive: false,
      reset: true,
      allowed: [
        { name: "thrust", type: "int" },
        { name: "afterBurnerThrust", type: "int" },
        { name: "reverseThrust", type: "int" },
        { name: "minRPM", type: "int", comment: "Idle / Minimum RPM" },
        { name: "maxRPM", type: "int", comment: "Maximum RPM" },
        { name: "idleRPM", type: "int" },
        { name: "spoolUpTime", type: "float" },
        { name: "spoolDownTime", type: "float" },
        { name: "consumption", type: "float" }
      ],
      ignored: [
        "object",
        "function",
        "undefined",
        "null",
        "boolean",
        "symbol",
        "array"
      ]
    }
  },
  {
    name: "ExperimentalFeatures",
    options: {
      allowed: [
        { name: "fuelSystem", type: "boolean", label: "Fuel Management System" },
        { name: "aircraftMarkers", type: "boolean", label: "Special Aircraft Markers" },
        { name: "aircraftRadar", type: "boolean", label: "Aircraft Radar" },
        { name: "careerSystem", type: "boolean", label: "Career & Transport System" }
      ],
      ignored: []
    }
  }
];
const log$t = Logger.create("AircraftSetupStore");
class AircraftSetupStore {
  /**
   * Captures the pristine factory setup of the currently loaded aircraft.
   * Runs whenever an aircraft spawns or changes.
   */
  static captureDefaults(aircraft, force = false) {
    var _a, _b;
    const ac = aircraft || ((_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance);
    if (!ac || !ac.definition) {
      log$t.debug("No aircraft instance available to capture defaults.");
      return;
    }
    const currentId = ac.id !== void 0 ? ac.id : "default";
    if (!force && this.capturedAircraftId === currentId && Object.keys(this.originalDefinitions).length > 0) {
      log$t.debug(`Aircraft ${currentId} defaults already captured.`);
      return;
    }
    this.capturedAircraftId = currentId;
    this.originalDefinitions = {};
    for (const [key, value] of Object.entries(ac.definition)) {
      if (typeof value === "number" || typeof value === "string" || typeof value === "boolean") {
        this.originalDefinitions[key] = value;
      }
    }
    this.originalEngines = [];
    if (Array.isArray(ac.engines)) {
      for (let i = 0; i < ac.engines.length; i++) {
        const eng = ac.engines[i];
        const engCopy = {};
        for (const [key, value] of Object.entries(eng)) {
          if (typeof value === "number" || typeof value === "string" || typeof value === "boolean") {
            engCopy[key] = value;
          }
        }
        this.originalEngines.push(engCopy);
      }
    }
    log$t.info(
      `Captured pristine setup for aircraft ${currentId}: ${Object.keys(this.originalDefinitions).length} definition props, ${this.originalEngines.length} engines.`
    );
  }
  static getDefinitionDefault(propName) {
    return this.originalDefinitions[propName];
  }
  static getEngineDefault(engineIndex, propName) {
    var _a;
    return (_a = this.originalEngines[engineIndex]) == null ? void 0 : _a[propName];
  }
  /**
   * Restores all definition properties on the live aircraft instance to their original numbers
   */
  static restoreDefinitions() {
    var _a, _b;
    const ac = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
    if (!(ac == null ? void 0 : ac.definition)) return 0;
    let count = 0;
    for (const [key, value] of Object.entries(this.originalDefinitions)) {
      const strictVal = typeof value === "number" ? Number(value) : value;
      if (key in ac.definition) {
        ac.definition[key] = strictVal;
        count++;
      }
      if (key in ac) {
        ac[key] = strictVal;
      }
    }
    log$t.info(`Restored ${count} definition properties to factory defaults`);
    return count;
  }
  /**
   * Restores all engine properties on the live aircraft instance to their original numbers
   */
  static restoreEngines() {
    var _a, _b, _c, _d;
    const ac = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
    if (!(ac == null ? void 0 : ac.engines) || !Array.isArray(ac.engines)) return 0;
    let count = 0;
    for (let i = 0; i < this.originalEngines.length; i++) {
      const liveEngine = ac.engines[i];
      const defaultEngine = this.originalEngines[i];
      if (!liveEngine || !defaultEngine) continue;
      for (const [key, value] of Object.entries(defaultEngine)) {
        const strictVal = typeof value === "number" ? Number(value) : value;
        if (key in liveEngine) {
          liveEngine[key] = strictVal;
          count++;
        }
        if (liveEngine.definition && key in liveEngine.definition) {
          liveEngine.definition[key] = strictVal;
        }
        if (((_d = (_c = ac.definition) == null ? void 0 : _c.engines) == null ? void 0 : _d[i]) && key in ac.definition.engines[i]) {
          ac.definition.engines[i][key] = strictVal;
        }
      }
    }
    log$t.info(`Restored ${count} engine properties to factory defaults`);
    return count;
  }
}
__publicField(AircraftSetupStore, "originalDefinitions", {});
__publicField(AircraftSetupStore, "originalEngines", []);
__publicField(AircraftSetupStore, "capturedAircraftId", null);
const log$s = Logger.create("AircraftConfigModule");
class AircraftConfigModule {
  constructor() {
    __publicField(this, "id", "aircraft-config");
    __publicField(this, "name", "Aircraft Tuning & Definitions");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Real-time live tuning for aerodynamic definitions and engine parameters");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
    __publicField(this, "unbindListeners", []);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(core2) {
    this.core = core2;
    await Props.load(propsData);
    AircraftSetupStore.captureDefaults();
    log$s.info("AircraftConfigModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    AircraftSetupStore.captureDefaults();
    this.unbindListeners.push(
      this.core.eventBus.on("aircraft:changed", async () => {
        var _a;
        if (!this._isEnabled) return;
        try {
          Props.cleanup();
          await Props.load(propsData);
          Aircraft.refresh();
          AircraftSetupStore.captureDefaults(void 0, true);
          log$s.info("Aircraft configuration reloaded for new aircraft");
          (_a = this.core) == null ? void 0 : _a.ui.requestReload();
        } catch (e) {
          log$s.error("Failed to reload aircraft config:", e);
        }
      })
    );
    log$s.info("AircraftConfigModule enabled");
  }
  async disable() {
    if (!this._isEnabled || !this.core) return;
    this._isEnabled = false;
    for (const unbind of this.unbindListeners) {
      unbind();
    }
    this.unbindListeners = [];
    log$s.info("AircraftConfigModule disabled");
  }
}
const aircraftConfigModule = new AircraftConfigModule();
var _tmpl$$x = /* @__PURE__ */ template(`<div class="w-full bg-gray-900 dark:bg-black rounded-md p-3"><div class="flex items-center justify-between mb-2"><span class="text-sm text-gray-400"></span><span class="text-sm font-mono text-green-400"></span></div><input type=color class="w-full h-8 rounded cursor-pointer">`), _tmpl$2$a = /* @__PURE__ */ template(`<div class="w-full bg-gray-900 dark:bg-black rounded-md p-3 flex items-center justify-between"><div><span class="text-sm text-gray-400"></span></div><div class="relative inline-block w-12 align-middle select-none transition duration-200 ease-in"><button type=button role=switch><span>`), _tmpl$3$a = /* @__PURE__ */ template(`<div class="text-xs text-gray-500">`), _tmpl$4$8 = /* @__PURE__ */ template(`<div class="w-full bg-gray-900 dark:bg-black rounded-md p-3"><div class="flex items-center justify-between mb-2"><div><span class="text-sm text-gray-400"></span></div><span class="text-sm font-mono text-green-400"></span></div><input type=range class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer">`), _tmpl$5$7 = /* @__PURE__ */ template(`<div class="text-xs text-gray-500 dark:text-gray-400 mt-2">`), _tmpl$6$7 = /* @__PURE__ */ template(`<div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1"><span></span><span>`), _tmpl$7$7 = /* @__PURE__ */ template(`<div class="w-full bg-gray-900 dark:bg-black rounded-md p-3 flex items-center justify-between"><span class="text-sm text-gray-400"></span><div class="flex items-center space-x-3"><input class="font-display text-2xl text-cyan-400 bg-transparent border-none w-28 text-right focus:ring-0 focus:outline-none p-0 [appearance:textfield] [&amp;::-webkit-outer-spin-button]:appearance-none [&amp;::-webkit-inner-spin-button]:appearance-none"><button type=button class="font-display bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center transition-colors select-none">x</button><div class="flex items-center space-x-1"><button type=button class="bg-gray-700 hover:bg-gray-600 text-white w-7 h-7 rounded-full flex items-center justify-center transition-colors"></button><button type=button class="bg-blue-500 hover:bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center transition-colors">`);
const log$r = Logger.create("Input");
const Input = (props) => {
  const notifyMode = props.notifyMode || "input";
  const notifyCategory = props.notifyCategory || "input_changes";
  const debounceApply = props.debounceApply ?? 0;
  let inputAttributes = {};
  let defaultValue;
  let reference;
  const multipliers = [1, 2, 5, 10, 100];
  const [currentMultiplierIndex, setCurrentMultiplierIndex] = createSignal(0);
  const multiplier = () => multipliers[currentMultiplierIndex()];
  const cycleMultiplier = () => {
    setCurrentMultiplierIndex((prev) => (prev + 1) % multipliers.length);
  };
  let stackTimeout = null;
  let applyTimeout = null;
  let lastCommittedValue = null;
  const commitStackedChange = (value) => {
    const strictNumber = props.type === "int" ? Math.round(Number(value)) : Number(value);
    try {
      const res = resource();
      if (res && props.name) {
        res[props.name] = strictNumber;
      }
      if (props.onChange && strictNumber !== lastCommittedValue) {
        props.onChange(strictNumber);
      }
    } catch (e) {
      log$r.error("Failed to commit physical input write:", e);
    }
    if (stackTimeout) {
      clearTimeout(stackTimeout);
      stackTimeout = null;
    }
    stackTimeout = window.setTimeout(() => {
      try {
        if (notifyMode === "input" || notifyMode === "both") {
          Notify.success(`${props.name} set to ${strictNumber}`, notifyCategory);
        }
        scheduleApply(strictNumber);
        lastCommittedValue = strictNumber;
      } catch (e) {
        log$r.error("Failed to commit stacked input change:", e);
      } finally {
        stackTimeout = null;
      }
    }, 80);
  };
  const scheduleApply = (value) => {
    if (!props.onApply) return;
    if (applyTimeout) {
      clearTimeout(applyTimeout);
      applyTimeout = null;
    }
    if (debounceApply && debounceApply > 0) {
      applyTimeout = window.setTimeout(() => {
        try {
          props.onApply && props.onApply(value);
        } catch (e) {
        }
        applyTimeout = null;
      }, debounceApply);
    } else {
      try {
        props.onApply && props.onApply(value);
      } catch (e) {
      }
    }
  };
  const flushApply = (value) => {
    if (applyTimeout) {
      clearTimeout(applyTimeout);
      applyTimeout = null;
    }
    try {
      props.onApply && props.onApply(value);
    } catch (e) {
    }
  };
  const notify = (msg, type = "success") => {
    const category = props.notifyCategory || notifyCategory;
    switch (type) {
      case "error":
        Notify.error(msg, category);
        break;
      case "info":
        Notify.info(msg, category);
        break;
      case "warning":
        Notify.warning(msg, category);
        break;
      default:
        Notify.success(msg, category);
    }
  };
  const resetToDefault = (overrideValue) => {
    if (!reference) return;
    if (!isResourceValid() && props.value === void 0) return;
    const targetVal = overrideValue !== void 0 ? overrideValue : defaultValue;
    if (targetVal === void 0) return;
    const parsedValue = prototypeOfValue() === "number" ? props.type === "int" ? Math.round(Number(targetVal)) : Number(targetVal) : targetVal;
    reference.value = String(parsedValue);
    const res = resource();
    if (res && props.name) {
      res[props.name] = parsedValue;
    }
    if (prototypeOfValue() === "number") {
      calculateMax(parsedValue);
    }
    if (props.onChange) props.onChange(parsedValue);
    if (props.onApply) props.onApply(parsedValue);
    scheduleApply(parsedValue);
    lastCommittedValue = parsedValue;
  };
  try {
    if (!props.resource && props.value === void 0 && !props.name) {
      throw new Error("Input component requires either a resource/name pair or a value prop.");
    }
    if (props.resource && typeof props.resource !== "string" && typeof props.resource !== "object") {
      throw new Error("Input component resource prop must be an object or string.");
    }
  } catch (e) {
    log$r.error("Input validation failed:", e);
    return null;
  }
  const resource = () => {
    if (!props.resource) return null;
    if (typeof props.resource === "string") {
      const obj = getObjectFromPath(props.resource, true);
      if (!obj) return null;
      return obj;
    }
    return props.resource;
  };
  const isResourceValid = () => {
    const res = resource();
    return res !== null && res !== void 0;
  };
  const prototypeOfValue = () => {
    return ["int", "float"].includes(props.type ?? "") ? "number" : "text";
  };
  const values = () => {
    if (!isResourceValid()) return {};
    if (prototypeOfValue() === "number") {
      const res = resource();
      if (!res || !props.name || !(props.name in res)) return {};
      const resourceValue = Number(res[props.name]) || 0;
      const isNegative = resourceValue < 0;
      return {
        min: props.min !== void 0 ? String(props.min) : isNegative ? String(Math.min(-1e5, resourceValue * 10)) : "0",
        value: resourceValue,
        max: props.max !== void 0 ? String(props.max) : isNegative ? "0" : String(Math.max(1e5, resourceValue * 10)),
        step: props.type == "float" ? "0.1" : "1"
      };
    }
  };
  const setDefaults = () => {
    if (!isResourceValid()) return;
    const res = resource();
    if (res && props.name && props.name in res) {
      defaultValue = res[props.name];
    }
  };
  const between = () => {
    if (prototypeOfValue() !== "number" || !reference) return false;
    const value = Number(reference.value);
    const min = Number(reference.min);
    const max = Number(reference.max);
    if (isNaN(value)) return false;
    return value >= min && value <= max;
  };
  const calculateMax = (candidateValue) => {
    if (!reference) return;
    if (props.min !== void 0 && props.max !== void 0) {
      reference.min = String(props.min);
      reference.max = String(props.max);
      reference.placeholder = `Between ${reference.min} and ${reference.max}`;
      return;
    }
    if (!isResourceValid()) {
      reference.min = "-999999";
      reference.max = "999999";
      return;
    }
    const res = resource();
    if (!res || !props.name || !(props.name in res)) return;
    const resourceValue = Number(res[props.name]) || 0;
    const testValue = candidateValue !== void 0 && !isNaN(candidateValue) ? candidateValue : resourceValue;
    if (props.min !== void 0) {
      reference.min = String(props.min);
    } else {
      const minBound = Math.min(0, resourceValue, testValue);
      reference.min = minBound < 0 ? String(Math.min(-1e5, minBound * 10)) : "0";
    }
    if (props.max !== void 0) {
      reference.max = String(props.max);
    } else {
      const maxBound = Math.max(0, resourceValue, testValue);
      reference.max = String(Math.max(1e5, maxBound * 10));
    }
    reference.placeholder = `Min ${reference.min}, Max ${reference.max}`;
  };
  const reset = (overrideValue) => {
    if (!isResourceValid() && props.value === void 0) return;
    const targetVal = overrideValue !== void 0 ? overrideValue : defaultValue;
    if (targetVal === void 0) return notify("No default value set.", "error");
    resetToDefault(overrideValue);
    if (reference) {
      notify(`${props.name} reset to ${reference.value}`, "info");
    }
  };
  if (props.ref) {
    props.ref({
      reset,
      resetToDefault,
      setValue: resetToDefault
    });
  }
  const apply = (event) => {
    if (prototypeOfValue() === "number") {
      if (event instanceof KeyboardEvent) {
        if (["ArrowUp", "ArrowDown"].includes(event.key)) {
          event.preventDefault();
          const isMac = navigator.platform === "MacIntel";
          const currentValue = isNaN(parseFloat((reference == null ? void 0 : reference.value) || "0")) ? parseFloat((reference == null ? void 0 : reference.min) || "0") || 0 : parseFloat((reference == null ? void 0 : reference.value) || "0");
          const direction = event.key === "ArrowUp" ? 1 : -1;
          const typeModifier = props.type === "int" ? 10 : 1;
          const keyboardModifier = (isMac ? event.metaKey : event.ctrlKey) ? 100 * typeModifier : event.shiftKey ? 10 * typeModifier : event.altKey ? 0.1 * typeModifier : 1 * typeModifier;
          const currentMultiplier = multiplier();
          const totalModifier = keyboardModifier * currentMultiplier;
          const decimals = Math.max((currentValue.toString().split(".")[1] || "").length, event.altKey ? 1 : 0);
          const newValue = currentValue + direction * totalModifier;
          reference.value = newValue.toFixed(decimals);
          if (props.min === void 0 || props.max === void 0) {
            calculateMax(newValue);
          }
          if (!between()) {
            if (!isResourceValid()) return;
            const res = resource();
            if (res && props.name && props.name in res) {
              reference.value = res[props.name];
            }
            return notify(`Value must be between ${reference == null ? void 0 : reference.min} and ${reference == null ? void 0 : reference.max}`, "error");
          }
          calculateMax(newValue);
          commitStackedChange(parseFloat(reference.value));
        }
      } else if (event instanceof InputEvent) {
        if (!reference) return;
        const rawText = reference.value.trim();
        if (rawText === "" || rawText === "-") {
          return;
        }
        const numericValue = parseFloat(rawText);
        if (!isNaN(numericValue) && (props.min === void 0 || props.max === void 0)) {
          calculateMax(numericValue);
        }
        if (!between()) {
          if (!isResourceValid()) return;
          const res = resource();
          if (res && props.name && props.name in res) {
            reference.value = res[props.name];
          }
          return notify(`Value must be between ${reference == null ? void 0 : reference.min} and ${reference == null ? void 0 : reference.max}`, "error");
        }
        calculateMax(numericValue);
        commitStackedChange(numericValue);
      }
    }
  };
  const increment = () => {
    if (prototypeOfValue() !== "number" || !reference) return;
    if (!isResourceValid()) return;
    const currentValue = isNaN(parseFloat(reference.value || "0")) ? parseFloat(reference.min || "0") || 0 : parseFloat(reference.value || "0");
    const baseStep = props.type === "int" ? 1 : 0.1;
    const step = baseStep * multiplier();
    const decimals = props.type === "int" ? 0 : Math.max(1, Math.ceil(Math.log10(1 / step)));
    const newValue = currentValue + step;
    reference.value = newValue.toFixed(decimals);
    if (props.min === void 0 || props.max === void 0) {
      calculateMax(newValue);
    }
    if (!between()) {
      const res = resource();
      if (res && props.name && props.name in res) {
        reference.value = res[props.name];
      }
      return notify(`Value must be between ${reference.min} and ${reference.max}`, "error");
    }
    calculateMax(newValue);
    commitStackedChange(parseFloat(reference.value));
  };
  const decrement = () => {
    if (prototypeOfValue() !== "number" || !reference) return;
    if (!isResourceValid()) return;
    const currentValue = isNaN(parseFloat(reference.value || "0")) ? parseFloat(reference.min || "0") || 0 : parseFloat(reference.value || "0");
    const baseStep = props.type === "int" ? 1 : 0.1;
    const step = baseStep * multiplier();
    const decimals = props.type === "int" ? 0 : Math.max(1, Math.ceil(Math.log10(1 / step)));
    const newValue = currentValue - step;
    reference.value = newValue.toFixed(decimals);
    if (props.min === void 0 || props.max === void 0) {
      calculateMax(newValue);
    }
    if (!between()) {
      const res = resource();
      if (res && props.name && props.name in res) {
        reference.value = res[props.name];
      }
      return notify(`Value must be between ${reference.min} and ${reference.max}`, "error");
    }
    calculateMax(newValue);
    commitStackedChange(parseFloat(reference.value));
  };
  inputAttributes = values();
  onMount(() => {
    calculateMax();
    setDefaults();
  });
  onCleanup(() => {
    if (stackTimeout) {
      clearTimeout(stackTimeout);
      stackTimeout = null;
    }
    if (applyTimeout) {
      clearTimeout(applyTimeout);
      applyTimeout = null;
    }
    reference = void 0;
  });
  if (props.type === "color") {
    const currentVal = () => {
      if (props.value !== void 0) {
        if (typeof props.value === "function") {
          try {
            return String(props.value());
          } catch (e) {
            return String(props.value);
          }
        }
        return String(props.value);
      }
      const res = resource();
      if (res && props.name && props.name in res) return String(res[props.name]);
      return "#ffffff";
    };
    return (() => {
      var _el$ = _tmpl$$x(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.nextSibling, _el$5 = _el$2.nextSibling;
      insert(_el$3, () => props.label || formatLabel(String(props.name || "")));
      insert(_el$4, currentVal);
      _el$5.$$input = (e) => {
        const value = String(e.currentTarget.value);
        props.onChange && props.onChange(value);
        if (isResourceValid() && props.name) {
          const res = resource();
          if (res) res[props.name] = value;
        }
        scheduleApply(value);
      };
      createRenderEffect(() => _el$5.value = currentVal());
      return _el$;
    })();
  }
  if (props.type === "boolean") {
    const currentVal = () => {
      if (props.value !== void 0) {
        if (typeof props.value === "function") {
          try {
            return Boolean(props.value());
          } catch (e) {
            return Boolean(props.value);
          }
        }
        return Boolean(props.value);
      }
      const res = resource();
      if (res && props.name && props.name in res) return Boolean(res[props.name]);
      return false;
    };
    return (() => {
      var _el$6 = _tmpl$2$a(), _el$7 = _el$6.firstChild, _el$8 = _el$7.firstChild, _el$9 = _el$7.nextSibling, _el$10 = _el$9.firstChild, _el$11 = _el$10.firstChild;
      insert(_el$8, () => props.label || formatLabel(String(props.name || "")));
      insert(_el$7, (() => {
        var _c$ = memo(() => !!props.comment);
        return () => _c$() && (() => {
          var _el$12 = _tmpl$3$a();
          insert(_el$12, () => props.comment);
          return _el$12;
        })();
      })(), null);
      _el$10.$$click = () => {
        const newValue = !currentVal();
        props.onChange && props.onChange(newValue);
        if (isResourceValid() && props.name) {
          const res = resource();
          if (res) res[props.name] = newValue;
        }
        flushApply(newValue);
      };
      createRenderEffect((_p$) => {
        var _v$ = `relative inline-flex h-6 w-12 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out ${currentVal() ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"}`, _v$2 = currentVal(), _v$3 = `absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-all duration-200 ${currentVal() ? "right-0 border-green-500" : "left-0 border-gray-300 dark:border-gray-600"}`;
        _v$ !== _p$.e && className(_el$10, _p$.e = _v$);
        _v$2 !== _p$.t && setAttribute(_el$10, "aria-checked", _p$.t = _v$2);
        _v$3 !== _p$.a && className(_el$11, _p$.a = _v$3);
        return _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      });
      return _el$6;
    })();
  }
  if (props.type === "range") {
    const currentVal = () => {
      if (props.value !== void 0) {
        if (typeof props.value === "function") {
          try {
            return Number(props.value());
          } catch (e) {
            return Number(props.value);
          }
        }
        return Number(props.value);
      }
      const res = resource();
      if (res && props.name && props.name in res) return Number(res[props.name]);
      return 0;
    };
    const decimals = (() => {
      const s = props.step ?? 1;
      const n = typeof s === "number" ? s : parseFloat(String(s));
      if (!isFinite(n) || n <= 0) return 0;
      const d = Math.max(0, -Math.floor(Math.log10(n)));
      return d;
    })();
    const formatValue = (v) => {
      if (props.valueFormatter) return props.valueFormatter(v);
      return Number.isFinite(v) ? v.toFixed(decimals) : String(v);
    };
    const showLimits = props.showLimits !== void 0 ? props.showLimits : true;
    return (() => {
      var _el$13 = _tmpl$4$8(), _el$14 = _el$13.firstChild, _el$15 = _el$14.firstChild, _el$16 = _el$15.firstChild, _el$17 = _el$15.nextSibling, _el$18 = _el$14.nextSibling;
      insert(_el$16, () => props.label || formatLabel(String(props.name || "")));
      insert(_el$17, () => formatValue(currentVal()), null);
      insert(_el$17, () => props.unit ? ` ${props.unit}` : "", null);
      _el$18.$$pointerup = (e) => {
        const v = Number(e.currentTarget.value);
        flushApply(v);
      };
      _el$18.$$input = (e) => {
        const value = Number(e.currentTarget.value);
        if (props.onChange) props.onChange(value);
        if (isResourceValid() && props.name) {
          const res = resource();
          if (res && props.name) res[props.name] = value;
        }
        if (notifyMode === "input" || notifyMode === "both") {
          Notify.success(`${formatValue(value)}${props.unit ? " " + props.unit : ""}`, props.notifyCategory || notifyCategory);
        }
        scheduleApply(value);
      };
      _el$18.addEventListener("keypress", (e) => e.stopPropagation());
      _el$18.$$keyup = (e) => e.stopPropagation();
      _el$18.$$keydown = (e) => e.stopPropagation();
      insert(_el$13, (() => {
        var _c$2 = memo(() => !!props.comment);
        return () => _c$2() && (() => {
          var _el$19 = _tmpl$5$7();
          insert(_el$19, () => props.comment);
          return _el$19;
        })();
      })(), null);
      insert(_el$13, showLimits && (() => {
        var _el$20 = _tmpl$6$7(), _el$21 = _el$20.firstChild, _el$22 = _el$21.nextSibling;
        insert(_el$21, () => props.min ?? 0, null);
        insert(_el$21, () => props.unit ? ` ${props.unit}` : "", null);
        insert(_el$21, () => props.minLabel ? ` • ${props.minLabel}` : "", null);
        insert(_el$22, () => props.max ?? 100, null);
        insert(_el$22, () => props.unit ? ` ${props.unit}` : "", null);
        insert(_el$22, () => props.maxLabel ? ` • ${props.maxLabel}` : "", null);
        return _el$20;
      })(), null);
      createRenderEffect((_p$) => {
        var _v$4 = props.min ?? 0, _v$5 = props.max ?? 100, _v$6 = props.step ?? 1;
        _v$4 !== _p$.e && setAttribute(_el$18, "min", _p$.e = _v$4);
        _v$5 !== _p$.t && setAttribute(_el$18, "max", _p$.t = _v$5);
        _v$6 !== _p$.a && setAttribute(_el$18, "step", _p$.a = _v$6);
        return _p$;
      }, {
        e: void 0,
        t: void 0,
        a: void 0
      });
      createRenderEffect(() => _el$18.value = currentVal());
      return _el$13;
    })();
  }
  return (() => {
    var _el$23 = _tmpl$7$7(), _el$24 = _el$23.firstChild, _el$25 = _el$24.nextSibling, _el$26 = _el$25.firstChild, _el$27 = _el$26.nextSibling;
    _el$27.firstChild;
    var _el$29 = _el$27.nextSibling, _el$30 = _el$29.firstChild, _el$31 = _el$30.nextSibling;
    insert(_el$24, () => formatLabel(String(props.name || "")));
    var _ref$ = reference;
    typeof _ref$ === "function" ? use(_ref$, _el$26) : reference = _el$26;
    spread(_el$26, mergeProps({
      get type() {
        return prototypeOfValue();
      }
    }, inputAttributes, {
      "onInput": (e) => apply(e),
      "onKeyDown": (e) => {
        e.stopPropagation();
        apply(e);
      },
      "onKeyUp": (e) => e.stopPropagation(),
      "onKeyPress": (e) => e.stopPropagation(),
      "onBlur": () => {
        if (prototypeOfValue() === "number" && reference) {
          const rawText = reference.value.trim();
          if (rawText === "" || rawText === "-" || isNaN(parseFloat(rawText))) {
            const res = resource();
            if (res && props.name && props.name in res) {
              reference.value = res[props.name];
              calculateMax();
            }
          }
        }
      }
    }), false, false);
    _el$27.$$click = cycleMultiplier;
    insert(_el$27, multiplier, null);
    _el$30.$$click = decrement;
    insert(_el$30, createComponent(Minus, {
      "class": "w-4 h-4"
    }));
    _el$31.$$click = increment;
    insert(_el$31, createComponent(Plus, {
      "class": "w-4 h-4"
    }));
    return _el$23;
  })();
};
delegateEvents(["input", "click", "keydown", "keyup", "pointerup"]);
var _tmpl$$w = /* @__PURE__ */ template(`<div class="p-6 text-center text-gray-400 dark:text-gray-500 font-sans space-y-2"><div class="text-3xl animate-bounce">✈️</div><p class="text-sm font-medium">Waiting for aircraft to load...</p><p class="text-xs text-gray-500">Definitions will appear as soon as the aircraft is active.`), _tmpl$2$9 = /* @__PURE__ */ template(`<li class="flex gap-2">`), _tmpl$3$9 = /* @__PURE__ */ template(`<div class="p-4 text-center text-red-400 text-xs">Failed to load definitions. Check console for details.`);
const log$q = Logger.create("Definitions");
const inputRefs = /* @__PURE__ */ new Map();
const resetDefinitions = () => {
  const restoredCount = AircraftSetupStore.restoreDefinitions();
  let resetCount = 0;
  inputRefs.forEach((ref, propName) => {
    if (ref && typeof ref.resetToDefault === "function") {
      const defaultVal = AircraftSetupStore.getDefinitionDefault(propName);
      ref.resetToDefault(defaultVal);
      resetCount++;
    } else if (ref && typeof ref.reset === "function") {
      ref.reset();
      resetCount++;
    }
  });
  if (resetCount > 0 || restoredCount > 0) {
    const total = Math.max(resetCount, restoredCount);
    log$q.info(`Reset ${total} definition properties to factory defaults`);
    Notify.successNow(`${total} definition properties reset to default aircraft setup`);
  } else {
    Notify.errorNow("No definition properties to reset");
  }
};
const renderDefinitionsTab = async () => {
  return await new Promise((resolve) => {
    var _a, _b, _c, _d, _e;
    try {
      const definition = (_c = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance) == null ? void 0 : _c.definition;
      if (!definition) {
        log$q.debug("No definition found yet, showing waiting placeholder.");
        resolve([_tmpl$$w()]);
        return;
      }
      const {
        allowed,
        ignored,
        reset
      } = Props.Definition || {
        allowed: [],
        ignored: [],
        reset: false
      };
      inputRefs.clear();
      const response = [];
      for (const item of Object.entries(definition)) {
        const [propName, prop] = item;
        const propType = typeof prop;
        if (ignored.includes(propType)) continue;
        const isAllowed = allowed.some((p) => p.name === propName);
        if (!isAllowed) continue;
        const syncType = (_d = allowed.find((p) => p.name === propName)) == null ? void 0 : _d.type;
        if (!syncType) continue;
        const hasComment = (_e = allowed.find((p) => p.name === propName)) == null ? void 0 : _e.comment;
        response.push((() => {
          var _el$2 = _tmpl$2$9();
          insert(_el$2, createComponent(Input, {
            name: propName,
            type: syncType,
            comment: hasComment,
            resource: "geofs.aircraft.instance.definition",
            onChange: (val) => {
              var _a2, _b2;
              try {
                const ac = (_b2 = (_a2 = unsafeWindow.geofs) == null ? void 0 : _a2.aircraft) == null ? void 0 : _b2.instance;
                if (!ac) return;
                if (ac.definition) {
                  ac.definition[propName] = val;
                }
                if (propName in ac) {
                  ac[propName] = val;
                }
                log$q.debug(`Definition ${propName} synced to ${val}`);
              } catch (err) {
                log$q.error(`Failed to sync definition ${propName}:`, err);
              }
            },
            ref: (el) => {
              if (reset && el) {
                inputRefs.set(propName, el);
              }
            }
          }));
          return _el$2;
        })());
      }
      log$q.debug(`Loaded ${response.length} definition properties`);
      resolve(response);
    } catch (e) {
      log$q.error("Failed to load definitions:", e);
      resolve([_tmpl$3$9()]);
    }
  });
};
const log$p = Logger.create("DefinitionsModule");
class DefinitionsModule {
  constructor() {
    __publicField(this, "id", "definitions");
    __publicField(this, "name", "Aircraft Definitions");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Real-time aerodynamic and airframe physics definition editor");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(core2) {
    this.core = core2;
    unsafeWindow.__efiDefinitionsModule = this;
    AircraftSetupStore.captureDefaults();
    log$p.info("DefinitionsModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    AircraftSetupStore.captureDefaults();
    this.core.ui.registerTab(this.getTabDefinition());
    log$p.info("DefinitionsModule enabled");
  }
  async disable() {
    if (!this._isEnabled || !this.core) return;
    this._isEnabled = false;
    this.core.ui.unregisterTab("definitions");
    log$p.info("DefinitionsModule disabled");
  }
  getTabDefinition() {
    return {
      id: "definitions",
      title: "Definitions",
      icon: DescriptionIcon,
      order: 10,
      className: "bg-gray-300/50 dark:bg-gray-900/70",
      render: async () => {
        return await renderDefinitionsTab();
      },
      onReset: resetDefinitions
    };
  }
}
const definitionsModule = new DefinitionsModule();
var _tmpl$$v = /* @__PURE__ */ template(`<div class="p-6 text-center text-gray-400 dark:text-gray-500 font-sans space-y-2"><div class="text-3xl animate-bounce">⚙️</div><p class="text-sm font-medium">Waiting for aircraft engines...</p><p class="text-xs text-gray-500">Engine parameters will appear as soon as the aircraft is active.`), _tmpl$2$8 = /* @__PURE__ */ template(`<li class="flex gap-2">`), _tmpl$3$8 = /* @__PURE__ */ template(`<details class="group/engine bg-gray-800/50 dark:bg-black/30 rounded-lg"><summary class="flex items-center justify-between gap-2 p-3 font-medium cursor-pointer list-none [&amp;::-webkit-details-marker]:hidden"><span class="flex gap-2 text-gray-900 dark:text-white"></span></summary><article class="px-4 pb-4"><ul class="flex flex-col gap-4 pl-2 mt-2">`), _tmpl$4$7 = /* @__PURE__ */ template(`<div class="p-4 text-center text-red-400 text-xs">Failed to load engines. Check console for details.`);
const log$o = Logger.create("Engines");
const engineInputRefs = /* @__PURE__ */ new Map();
const resetEngines = () => {
  const restoredCount = AircraftSetupStore.restoreEngines();
  let resetCount = 0;
  engineInputRefs.forEach((propsMap, engineKey) => {
    const engineIndex = parseInt(engineKey.replace("engine_", ""), 10) || 0;
    propsMap.forEach((ref, propName) => {
      if (ref && typeof ref.resetToDefault === "function") {
        const defaultVal = AircraftSetupStore.getEngineDefault(engineIndex, propName);
        ref.resetToDefault(defaultVal);
        resetCount++;
      } else if (ref && typeof ref.reset === "function") {
        ref.reset();
        resetCount++;
      }
    });
  });
  if (resetCount > 0 || restoredCount > 0) {
    const total = Math.max(resetCount, restoredCount);
    log$o.info(`Reset ${total} engine properties to factory defaults`);
    Notify.successNow(`${total} engine properties reset to default aircraft setup`);
  } else {
    Notify.errorNow("No engine properties to reset");
  }
};
const renderEnginesTab = async () => {
  return await new Promise((resolve) => {
    var _a, _b, _c, _d, _e;
    try {
      const engines = (_c = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance) == null ? void 0 : _c.engines;
      if (!engines || !Array.isArray(engines) || !engines.length) {
        log$o.debug("No engines found yet, showing waiting placeholder.");
        resolve([_tmpl$$v()]);
        return;
      }
      const {
        allowed,
        ignored,
        reset
      } = Props.Engines || {
        allowed: [],
        ignored: [],
        reset: false
      };
      engineInputRefs.clear();
      const response = [];
      for (let i = 0; i < engines.length; i++) {
        const engineName = engines[i].name || `Engine ${i + 1}`;
        const engineKey = `engine_${i}`;
        const currentEngine = engines[i];
        if (!engineInputRefs.has(engineKey)) {
          engineInputRefs.set(engineKey, /* @__PURE__ */ new Map());
        }
        const currentEngineRefs = engineInputRefs.get(engineKey);
        const engineInputs = [];
        for (const item of Object.entries(currentEngine)) {
          const [propName, prop] = item;
          const propType = typeof prop;
          if (ignored.includes(propType)) continue;
          const isAllowed = allowed.some((p) => p.name === propName);
          if (!isAllowed) continue;
          const syncType = (_d = allowed.find((p) => p.name === propName)) == null ? void 0 : _d.type;
          if (!syncType) continue;
          const hasComment = (_e = allowed.find((p) => p.name === propName)) == null ? void 0 : _e.comment;
          engineInputs.push((() => {
            var _el$2 = _tmpl$2$8();
            insert(_el$2, createComponent(Input, {
              name: propName,
              type: syncType,
              comment: hasComment,
              resource: `geofs.aircraft.instance.engines.${i}`,
              onChange: (val) => {
                var _a2, _b2, _c2;
                try {
                  const ac = (_b2 = (_a2 = unsafeWindow.geofs) == null ? void 0 : _a2.aircraft) == null ? void 0 : _b2.instance;
                  if (!ac) return;
                  if (ac.engines && ac.engines[i]) {
                    ac.engines[i][propName] = val;
                    if (ac.engines[i].definition) {
                      ac.engines[i].definition[propName] = val;
                    }
                  }
                  if (((_c2 = ac.definition) == null ? void 0 : _c2.engines) && ac.definition.engines[i]) {
                    ac.definition.engines[i][propName] = val;
                  }
                  log$o.debug(`Engine ${i} ${propName} synced to ${val}`);
                } catch (err) {
                  log$o.error(`Failed to sync engine ${i} ${propName}:`, err);
                }
              },
              ref: (el) => {
                if (reset && el) {
                  currentEngineRefs.set(propName, el);
                }
              }
            }));
            return _el$2;
          })());
        }
        response.push((() => {
          var _el$3 = _tmpl$3$8(), _el$4 = _el$3.firstChild, _el$5 = _el$4.firstChild, _el$6 = _el$4.nextSibling, _el$7 = _el$6.firstChild;
          insert(_el$5, engineName);
          insert(_el$4, createComponent(ExpandMore, {
            "class": "w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform duration-300 ease-in-out group-open/engine:rotate-180"
          }), null);
          insert(_el$7, engineInputs);
          return _el$3;
        })());
      }
      log$o.debug(`Loaded ${engines.length} engines`);
      resolve(response);
    } catch (e) {
      log$o.error("Failed to load engines:", e);
      resolve([_tmpl$4$7()]);
    }
  });
};
const log$n = Logger.create("EnginesModule");
class EnginesModule {
  constructor() {
    __publicField(this, "id", "engines");
    __publicField(this, "name", "Aircraft Engines");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Real-time live multi-engine thrust and RPM parameter editor");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(core2) {
    this.core = core2;
    unsafeWindow.__efiEnginesModule = this;
    AircraftSetupStore.captureDefaults();
    log$n.info("EnginesModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    AircraftSetupStore.captureDefaults();
    this.core.ui.registerTab(this.getTabDefinition());
    log$n.info("EnginesModule enabled");
  }
  async disable() {
    if (!this._isEnabled || !this.core) return;
    this._isEnabled = false;
    this.core.ui.unregisterTab("engines");
    log$n.info("EnginesModule disabled");
  }
  getTabDefinition() {
    return {
      id: "engines",
      title: "Engines",
      icon: EngineIcon,
      order: 20,
      className: "bg-gray-300/50 dark:bg-gray-900/70",
      render: async () => {
        return await renderEnginesTab();
      },
      onReset: resetEngines
    };
  }
}
const enginesModule = new EnginesModule();
const log$m = Logger.create("InstrumentManager");
const _InstrumentManager = class _InstrumentManager {
  static init() {
    if (this.isInitialized) return;
    const instruments = unsafeWindow.instruments;
    if (!instruments) {
      log$m.warn("GeoFS instruments system not available yet");
      return;
    }
    this.isInitialized = true;
    this.installGeoFSSyncHooks();
    log$m.info("InstrumentManager initialized with gap-free responsive cockpit panel engine");
  }
  /**
   * Installs synchronization hooks on GeoFS instruments engine
   */
  static installGeoFSSyncHooks() {
    var _a;
    if (this.hooksInstalled) return;
    const instruments = unsafeWindow.instruments;
    const geofs = unsafeWindow.geofs;
    if (!instruments) return;
    this.hooksInstalled = true;
    const origInit = instruments.init;
    if (typeof origInit === "function") {
      instruments.init = function(...args) {
        const res = origInit.apply(this, args);
        if (!_InstrumentManager.isReinitializing) {
          _InstrumentManager.reinitializeActiveInstruments();
        }
        return res;
      };
    }
    const origHide = instruments.hide;
    if (typeof origHide === "function") {
      instruments.hide = function(...args) {
        const res = origHide.apply(this, args);
        _InstrumentManager.setGlobalVisibility(false);
        return res;
      };
    }
    const origShow = instruments.show;
    if (typeof origShow === "function") {
      instruments.show = function(...args) {
        const res = origShow.apply(this, args);
        _InstrumentManager.setGlobalVisibility(true);
        setTimeout(() => {
          _InstrumentManager.recalculateAllInstrumentPositions();
        }, 50);
        return res;
      };
    }
    const origToggle = instruments.toggle;
    if (typeof origToggle === "function") {
      instruments.toggle = function(...args) {
        const res = origToggle.apply(this, args);
        const isVisible = instruments.visible !== false && instruments.isVisible !== false;
        _InstrumentManager.setGlobalVisibility(isVisible);
        if (isVisible) {
          setTimeout(() => {
            _InstrumentManager.recalculateAllInstrumentPositions();
          }, 50);
        }
        return res;
      };
    }
    const origRescale = instruments.rescale;
    if (typeof origRescale === "function") {
      instruments.rescale = function(...args) {
        const res = origRescale.apply(this, args);
        _InstrumentManager.recalculateAllInstrumentPositions();
        return res;
      };
    }
    const origUpdateScreenPositions = instruments.updateScreenPositions;
    if (typeof origUpdateScreenPositions === "function") {
      instruments.updateScreenPositions = function(...args) {
        const res = origUpdateScreenPositions.apply(this, args);
        if (!_InstrumentManager.isReinitializing) {
          _InstrumentManager.recalculateAllInstrumentPositions();
        }
        return res;
      };
    }
    window.addEventListener("resize", () => {
      this.recalculateAllInstrumentPositions();
    });
    if ((_a = geofs == null ? void 0 : geofs.api) == null ? void 0 : _a.callbacks) {
      geofs.api.addCallback && geofs.api.addCallback("aircraftLoaded", () => {
        setTimeout(() => {
          this.reinitializeActiveInstruments();
        }, 350);
      });
    }
    window.addEventListener("cameraChange", () => {
      setTimeout(() => {
        this.recalculateAllInstrumentPositions();
      }, 50);
    });
    const geofsJQuery = unsafeWindow.jQuery || unsafeWindow.$;
    if (geofsJQuery) {
      try {
        geofsJQuery(document).on("cameraChange", () => {
          setTimeout(() => {
            this.recalculateAllInstrumentPositions();
          }, 50);
        });
      } catch {
      }
    }
    window.addEventListener("keydown", (e) => {
      if (e.key === "i" || e.key === "I") {
        const target = e.target;
        if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
        setTimeout(() => {
          this.recalculateAllInstrumentPositions();
        }, 100);
      }
    });
  }
  static setGlobalVisibility(visible) {
    var _a;
    this.areInstrumentsGloballyVisible = visible;
    const instruments = unsafeWindow.instruments;
    for (const [name, registered] of this.registeredInstruments) {
      if (registered.isActive) {
        const indicator = ((_a = instruments == null ? void 0 : instruments.list) == null ? void 0 : _a[name]) || registered.indicator;
        if (indicator) {
          indicator.visibility = visible;
          const container = indicator.container || indicator.domElement;
          if (container && container.style) {
            container.style.display = visible ? "" : "none";
          }
        }
      }
    }
    if (visible) {
      this.recalculateAllInstrumentPositions();
      requestAnimationFrame(() => {
        this.recalculateAllInstrumentPositions();
      });
      setTimeout(() => {
        this.recalculateAllInstrumentPositions();
      }, 50);
      setTimeout(() => {
        this.recalculateAllInstrumentPositions();
      }, 250);
    }
  }
  /**
   * Checks if an indicator is truly active and visible on the 2D panel
   * (eliminates ghost/hidden gauge slots that cause empty gaps)
   */
  static isIndicatorVisible(ind) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
    if (!ind || !ind.overlay) return false;
    if (ind.visibility === false) return false;
    if (ind.overlay.visibility === false) return false;
    if (ind.definition && ind.definition.visibility === false) return false;
    if (ind.overlay.definition && ind.overlay.definition.visibility === false) return false;
    const geofs = unsafeWindow.geofs;
    const isCockpitMode = ((_a = geofs == null ? void 0 : geofs.camera) == null ? void 0 : _a.currentModeName) === "cockpit";
    if (((_b = ind.definition) == null ? void 0 : _b.cockpit) && !isCockpitMode) {
      return false;
    }
    const el = ((_d = (_c = ind.overlay.compositorLayer) == null ? void 0 : _c._$element) == null ? void 0 : _d[0]) || ind.container || ind.domElement;
    if (el) {
      if ((_e = el.classList) == null ? void 0 : _e.contains("geofs-hidden")) return false;
      if (((_f = el.style) == null ? void 0 : _f.display) === "none") return false;
      if ((_h = (_g = el.getAttribute) == null ? void 0 : _g.call(el, "style")) == null ? void 0 : _h.includes("display: none")) return false;
    }
    const mask = (_j = (_i = ind.overlay.compositorLayer) == null ? void 0 : _i._$mask) == null ? void 0 : _j[0];
    if (mask) {
      if ((_k = mask.classList) == null ? void 0 : _k.contains("geofs-hidden")) return false;
      if (((_l = mask.style) == null ? void 0 : _l.display) === "none") return false;
    }
    return true;
  }
  /**
   * Filters and retrieves valid cockpit panel indicators in stable sequential order:
   * Native aircraft gauges first, followed by active custom gauges (efiRadar, efiFuelGauge).
   * Excludes non-gauge items like pads (brakes, gear, flaps), wind indicators, and hidden gauges.
   */
  static getPanelIndicators() {
    var _a, _b;
    const instruments = unsafeWindow.instruments;
    if (!(instruments == null ? void 0 : instruments.list)) return [];
    const nativeGauges = [];
    const customGauges = [];
    for (const key in instruments.list) {
      const ind = instruments.list[key];
      if (!ind || !ind.overlay) continue;
      const container = (_a = ind.definition) == null ? void 0 : _a.container;
      if (container && container !== ".geofs-instruments-container") {
        continue;
      }
      if (key === "wind" || ((_b = ind.definition) == null ? void 0 : _b.alignment)) {
        continue;
      }
      if (this.registeredInstruments.has(key)) {
        const reg = this.registeredInstruments.get(key);
        if (reg == null ? void 0 : reg.isActive) {
          customGauges.push({ name: key, indicator: ind });
        }
      } else {
        if (this.isIndicatorVisible(ind)) {
          nativeGauges.push({ name: key, indicator: ind });
        }
      }
    }
    customGauges.sort((a, b) => {
      if (a.name === "efiRadar") return -1;
      if (b.name === "efiRadar") return 1;
      return 0;
    });
    return [...nativeGauges, ...customGauges];
  }
  /**
   * Single-Row Responsive Layout Engine:
   *
   * Mathematical & Architecture Design:
   * 1. Collects all active cockpit panel gauges (native gauges + active custom gauges).
   * 2. Sequentially calculates unscaled X center positions using base gauge width (200px)
   *    and native GeoFS default margin (10px), starting flush from left (startX: 100px).
   * 3. Calculates the responsive scale factor: targetScale = Math.min(1.0, availableWidth / totalUnscaledWidth).
   * 4. Updates each indicator's `ind.overlay.definition.position.x/y` and invokes GeoFS's
   *    own `overlay.scaleAndPlace()` with a simulated viewport matching targetScale.
   *    This guarantees that the gauge body and ALL internal sub-overlays (needles, rotating dials,
   *    graduations, face plates) are scaled and placed synchronously by GeoFS without scattering.
   * 5. Updates `instruments.stackPosition` and `.geofs-instruments-container` width cleanly.
   */
  static recalculateAllInstrumentPositions() {
    if (this.isRecalculating) return;
    this.isRecalculating = true;
    try {
      const instruments = unsafeWindow.instruments;
      if (!instruments || !instruments.list) return;
      const activeIndicators = this.getPanelIndicators();
      if (activeIndicators.length === 0) return;
      const count = activeIndicators.length;
      const baseGaugeWidth = 200;
      const defaultMargin = instruments.defaultMargin !== void 0 ? instruments.defaultMargin : 10;
      const pitch = baseGaugeWidth + defaultMargin;
      const startX = 100;
      const baseCenterY = 100;
      const totalUnscaledWidth = startX + count * pitch - defaultMargin;
      const viewportWidth = window.innerWidth;
      const padsEl = document.querySelector(".geofs-pads-container");
      const padsWidth = padsEl && padsEl.offsetWidth > 40 ? padsEl.offsetWidth : 150;
      const safeRightPadding = Math.max(160, padsWidth + 30);
      const availableWidth = Math.max(260, viewportWidth - safeRightPadding);
      let targetScale = 1;
      if (totalUnscaledWidth > availableWidth) {
        targetScale = availableWidth / totalUnscaledWidth;
      }
      targetScale = Math.max(0.3, Math.min(1, targetScale));
      const customViewport = {
        x: targetScale * 1800,
        y: Math.max(600, window.innerHeight)
      };
      activeIndicators.forEach((item, index) => {
        const ind = item.indicator;
        if (!(ind == null ? void 0 : ind.overlay)) return;
        const unscaledCenterX = startX + baseGaugeWidth / 2 + index * pitch;
        if (!ind.overlay.definition) ind.overlay.definition = {};
        if (!ind.overlay.definition.position) ind.overlay.definition.position = {};
        ind.overlay.definition.position.x = unscaledCenterX;
        ind.overlay.definition.position.y = baseCenterY;
        ind.overlay.definition.rescale = true;
        ind.overlay.definition.rescalePosition = true;
        if (!ind.position) ind.position = {};
        ind.position.x = unscaledCenterX;
        ind.position.y = baseCenterY;
        if (typeof ind.rescale === "function") {
          try {
            ind.rescale();
          } catch {
          }
        }
        if (typeof ind.overlay.scaleAndPlace === "function") {
          try {
            ind.overlay.scaleAndPlace(null, null, customViewport);
          } catch (e) {
            log$m.warn(`Error placing overlay for ${item.name}:`, e);
          }
        }
      });
      instruments.stackPosition = {
        x: totalUnscaledWidth + defaultMargin,
        y: 0
      };
      const container = document.querySelector(".geofs-instruments-container");
      if (container) {
        container.style.width = `${Math.ceil(totalUnscaledWidth * targetScale)}px`;
        container.style.height = `${Math.ceil(baseGaugeWidth * targetScale)}px`;
      }
    } finally {
      this.isRecalculating = false;
    }
  }
  static registerDefinition(definition) {
    const instruments = unsafeWindow.instruments;
    if (!(instruments == null ? void 0 : instruments.definitions)) {
      log$m.error("instruments.definitions not available");
      return false;
    }
    const { name } = definition;
    ({
      container: definition.container,
      stackX: definition.stackX ?? true,
      stackY: definition.stackY,
      group: definition.group || "all",
      compositors: definition.compositors || "css",
      overlay: JSON.parse(JSON.stringify(definition.overlay))
    });
    if (definition.animations) {
      JSON.parse(JSON.stringify(definition.animations));
    }
    if (definition.visibility !== void 0) {
      definition.visibility;
    }
    this.registeredInstruments.set(name, {
      definition,
      indicator: null,
      isActive: false
    });
    log$m.debug(`Registered instrument definition in manager: ${name}`);
    return true;
  }
  static activateInstrument(name) {
    const instruments = unsafeWindow.instruments;
    if (!instruments) return false;
    const registered = this.registeredInstruments.get(name);
    if (!registered) return false;
    registered.isActive = true;
    this.reinitializeActiveInstruments();
    log$m.debug(`Activated instrument: ${name}`);
    return true;
  }
  static deactivateInstrument(name) {
    const registered = this.registeredInstruments.get(name);
    if (!registered) return false;
    registered.isActive = false;
    if (registered.definition.onDestroy) {
      try {
        registered.definition.onDestroy();
      } catch {
      }
    }
    this.reinitializeActiveInstruments();
    log$m.debug(`Deactivated instrument: ${name}`);
    return true;
  }
  static reinitializeActiveInstruments() {
    var _a, _b, _c, _d;
    if (this.isReinitializing) return;
    this.isReinitializing = true;
    try {
      const instruments = unsafeWindow.instruments;
      const geofs = unsafeWindow.geofs;
      if (!instruments || !geofs) return;
      let IndicatorClass = null;
      if (instruments.list) {
        for (const key in instruments.list) {
          if (!this.registeredInstruments.has(key)) {
            IndicatorClass = (_a = instruments.list[key]) == null ? void 0 : _a.constructor;
            if (IndicatorClass) break;
          }
        }
      }
      if (!IndicatorClass) {
        IndicatorClass = ((_b = geofs.gui) == null ? void 0 : _b.Indicator) || geofs.Indicator;
      }
      if (!IndicatorClass) return;
      for (const [name, registered] of this.registeredInstruments) {
        if (registered.isActive) {
          const geofsDef = {
            container: registered.definition.container,
            stackX: registered.definition.stackX ?? true,
            stackY: registered.definition.stackY,
            group: registered.definition.group || "all",
            compositors: registered.definition.compositors || "css",
            overlay: JSON.parse(JSON.stringify(registered.definition.overlay))
          };
          if (registered.definition.animations) {
            geofsDef.animations = JSON.parse(JSON.stringify(registered.definition.animations));
          }
          if (registered.definition.visibility !== void 0) {
            geofsDef.visibility = registered.definition.visibility;
          }
          instruments.definitions[name] = geofsDef;
          if (!instruments.list[name]) {
            try {
              const indicator = new IndicatorClass(instruments.definitions[name], name);
              instruments.list[name] = indicator;
              registered.indicator = indicator;
              if (indicator.init) indicator.init();
              if (registered.definition.onInit) {
                try {
                  registered.definition.onInit();
                } catch {
                }
              }
              indicator.visibility = this.areInstrumentsGloballyVisible;
              const container = indicator.container || indicator.domElement;
              if (container && container.style) {
                container.style.display = this.areInstrumentsGloballyVisible ? "" : "none";
              }
            } catch (e) {
              log$m.error(`Failed to instantiate instrument: ${name}`, e);
            }
          }
        } else {
          const indicator = instruments.list[name];
          if (indicator) {
            if (typeof indicator.destroy === "function") {
              try {
                indicator.destroy();
              } catch {
              }
            } else if ((_c = indicator.container) == null ? void 0 : _c.remove) {
              indicator.container.remove();
            } else if ((_d = indicator.domElement) == null ? void 0 : _d.remove) {
              indicator.domElement.remove();
            }
            delete instruments.list[name];
            delete instruments.definitions[name];
            registered.indicator = null;
          } else {
            delete instruments.definitions[name];
          }
        }
      }
      this.recalculateAllInstrumentPositions();
    } finally {
      this.isReinitializing = false;
    }
  }
  static isActive(name) {
    var _a;
    return ((_a = this.registeredInstruments.get(name)) == null ? void 0 : _a.isActive) ?? false;
  }
  static isVisible(name) {
    var _a;
    const instruments = unsafeWindow.instruments;
    const indicator = (_a = instruments == null ? void 0 : instruments.list) == null ? void 0 : _a[name];
    if (!indicator) return false;
    return indicator.visibility !== false;
  }
  static show(name) {
    var _a;
    const instruments = unsafeWindow.instruments;
    if ((_a = instruments == null ? void 0 : instruments.list) == null ? void 0 : _a[name]) {
      instruments.list[name].show();
      log$m.debug(`Showed instrument: ${name}`);
    }
  }
  static hide(name) {
    var _a;
    const instruments = unsafeWindow.instruments;
    if ((_a = instruments == null ? void 0 : instruments.list) == null ? void 0 : _a[name]) {
      instruments.list[name].hide();
      log$m.debug(`Hid instrument: ${name}`);
    }
  }
  static toggle(name) {
    if (this.isVisible(name)) {
      this.hide(name);
    } else {
      this.show(name);
    }
  }
  static cleanup() {
    for (const name of this.registeredInstruments.keys()) {
      this.deactivateInstrument(name);
    }
    this.registeredInstruments.clear();
    this.isInitialized = false;
    log$m.info("InstrumentManager cleaned up");
  }
};
__publicField(_InstrumentManager, "registeredInstruments", /* @__PURE__ */ new Map());
__publicField(_InstrumentManager, "isInitialized", false);
__publicField(_InstrumentManager, "areInstrumentsGloballyVisible", true);
__publicField(_InstrumentManager, "hooksInstalled", false);
__publicField(_InstrumentManager, "isReinitializing", false);
__publicField(_InstrumentManager, "isRecalculating", false);
let InstrumentManager = _InstrumentManager;
const groups = {
  default: [
    "9",
    "51",
    "52",
    "102",
    "1000",
    "1025",
    "1027",
    "2726",
    "2806",
    "2840",
    "2844",
    "2852",
    "3049",
    "4090",
    "4197",
    "4949",
    "5002"
  ],
  fighter: ["7", "15", "2808", "4251"],
  fighterJet: [
    "3",
    "18",
    "27",
    "29",
    "1024",
    "2310",
    "2364",
    "2556",
    "2581",
    "2857",
    "2948",
    "2988",
    "3591",
    "3617",
    "5229",
    "5347",
    "5405",
    "5431"
  ],
  glider: ["11", "41", "50", "53", "103", "2953", "2968"],
  singleEngine: [
    "1",
    "2",
    "8",
    "12",
    "13",
    "21",
    "22",
    "23",
    "31",
    "40",
    "1019",
    "1022",
    "1026",
    "1069",
    "2000",
    "2750",
    "2786",
    "2976",
    "2989",
    "3211",
    "4341",
    "4390",
    "4409",
    "4596",
    "5061",
    "5486",
    "5499"
  ],
  twinPistonEngine: ["14", "16", "28", "4398", "4401"],
  privateJet: [],
  twinTurboprop: ["6", "26", "2864", "3460"],
  twinjetNarrowBody: [
    "4",
    "238",
    "242",
    "1001",
    "1003",
    "1007",
    "1008",
    "2003",
    "2769",
    "2772",
    "2843",
    "2865",
    "2870",
    "2871",
    "2878",
    "2879",
    "2899",
    "3011",
    "3054",
    "3140",
    "3292",
    "3534",
    "4140",
    "4646",
    "4743",
    "4745",
    "5086",
    "5156",
    "5203",
    "5551"
  ],
  rearMountedTwinJet: [],
  wideBody4Engine: [
    "10",
    "252",
    "1002",
    "1010",
    "1012",
    "2153",
    "2752",
    "2951",
    "5193",
    "5211",
    "5314",
    "5409"
  ],
  twinjetNarrowBody2: [],
  twinjetWideBody: [
    "24",
    "25",
    "235",
    "237",
    "239",
    "240",
    "244",
    "1004",
    "1005",
    "1006",
    "1009",
    "1011",
    "2386",
    "2856",
    "2973",
    "3179",
    "3180",
    "3575",
    "4402",
    "4631",
    "4764"
  ],
  narrowBody4Engine: ["20", "1014", "2395"],
  trijet: ["1023", "5038"],
  regionalJet: [
    "236",
    "1015",
    "1016",
    "1017",
    "1018",
    "2004",
    "2700",
    "2706",
    "3036",
    "3307",
    "3341",
    "4017"
  ],
  heavyCargo: ["2788", "5516"],
  businessJet: ["5", "1021", "2461", "3109", "5073"],
  turbopropCommuter: [
    "247",
    "1013",
    "1020",
    "2418",
    "2420",
    "2426",
    "2892",
    "2943",
    "3289",
    "3436"
  ]
};
const AIRCRAFT_FUEL_PRESETS = {
  // General Aviation - Single Piston
  "1": {
    name: "Piper J-3 Cub",
    capacityGal: 12,
    idleFlowGalPerSec: 25e-5,
    // ~0.9 gal/hr
    cruiseFlowGalPerSec: 125e-5,
    // ~4.5 gal/hr
    maxFlowGalPerSec: 22e-4
    // ~7.9 gal/hr
  },
  "2": {
    name: "Cessna 172 Skyhawk",
    capacityGal: 56,
    idleFlowGalPerSec: 42e-5,
    // ~1.5 gal/hr
    cruiseFlowGalPerSec: 236e-5,
    // ~8.5 gal/hr
    maxFlowGalPerSec: 389e-5
    // ~14.0 gal/hr
  },
  "8": {
    name: "Alphajet",
    capacityGal: 525,
    idleFlowGalPerSec: 8e-3,
    cruiseFlowGalPerSec: 0.045,
    maxFlowGalPerSec: 0.11
  },
  "12": {
    name: "Pitts Special S-1",
    capacityGal: 20,
    idleFlowGalPerSec: 6e-4,
    cruiseFlowGalPerSec: 35e-4,
    maxFlowGalPerSec: 65e-4
  },
  "13": {
    name: "Extra 300S",
    capacityGal: 32,
    idleFlowGalPerSec: 8e-4,
    cruiseFlowGalPerSec: 42e-4,
    maxFlowGalPerSec: 8e-3
  },
  "21": {
    name: "de Havilland Canada DHC-2 Beaver",
    capacityGal: 95,
    idleFlowGalPerSec: 12e-4,
    cruiseFlowGalPerSec: 6e-3,
    maxFlowGalPerSec: 0.012
  },
  "40": {
    name: "Hughes 500D (Helicopter)",
    capacityGal: 64,
    idleFlowGalPerSec: 25e-4,
    cruiseFlowGalPerSec: 85e-4,
    maxFlowGalPerSec: 0.015
  },
  // Twin Piston / Turboprop
  "14": {
    name: "Beechcraft Baron 58",
    capacityGal: 166,
    idleFlowGalPerSec: 11e-4,
    cruiseFlowGalPerSec: 65e-4,
    maxFlowGalPerSec: 0.013
  },
  "16": {
    name: "Piper PA-34 Seneca",
    capacityGal: 128,
    idleFlowGalPerSec: 1e-3,
    cruiseFlowGalPerSec: 58e-4,
    maxFlowGalPerSec: 0.0115
  },
  "6": {
    name: "de Havilland Canada DHC-6 Twin Otter",
    capacityGal: 382,
    idleFlowGalPerSec: 45e-4,
    cruiseFlowGalPerSec: 0.018,
    maxFlowGalPerSec: 0.036
  },
  "26": {
    name: "Beechcraft Super King Air B200",
    capacityGal: 544,
    idleFlowGalPerSec: 55e-4,
    cruiseFlowGalPerSec: 0.024,
    maxFlowGalPerSec: 0.048
  },
  "247": {
    name: "ATR 72-600",
    capacityGal: 1780,
    idleFlowGalPerSec: 9e-3,
    cruiseFlowGalPerSec: 0.045,
    maxFlowGalPerSec: 0.085
  },
  "1013": {
    name: "Bombardier Dash 8 Q400",
    capacityGal: 1770,
    idleFlowGalPerSec: 0.01,
    cruiseFlowGalPerSec: 0.052,
    maxFlowGalPerSec: 0.098
  },
  // Business Jets & Regional
  "5": {
    name: "Embraer Phenom 100",
    capacityGal: 420,
    idleFlowGalPerSec: 75e-4,
    cruiseFlowGalPerSec: 0.035,
    maxFlowGalPerSec: 0.075
  },
  "1021": {
    name: "Cessna Citation X",
    capacityGal: 1930,
    idleFlowGalPerSec: 0.012,
    cruiseFlowGalPerSec: 0.06,
    maxFlowGalPerSec: 0.13
  },
  "236": {
    name: "Embraer E190",
    capacityGal: 3430,
    idleFlowGalPerSec: 0.016,
    cruiseFlowGalPerSec: 0.078,
    maxFlowGalPerSec: 0.17
  },
  "1015": {
    name: "Bombardier CRJ-700",
    capacityGal: 3100,
    idleFlowGalPerSec: 0.015,
    cruiseFlowGalPerSec: 0.072,
    maxFlowGalPerSec: 0.16
  },
  // Narrow-body Jet Airliners
  "4": {
    name: "Boeing 737-700",
    capacityGal: 6875,
    idleFlowGalPerSec: 0.025,
    // ~90 gal/hr per engine at idle
    cruiseFlowGalPerSec: 0.105,
    // ~378 gal/hr per engine at cruise
    maxFlowGalPerSec: 0.27
    // ~972 gal/hr per engine at TOGA
  },
  "1001": {
    name: "Boeing 737-800",
    capacityGal: 6875,
    idleFlowGalPerSec: 0.025,
    cruiseFlowGalPerSec: 0.108,
    maxFlowGalPerSec: 0.275
  },
  "242": {
    name: "Airbus A320neo",
    capacityGal: 6400,
    idleFlowGalPerSec: 0.023,
    cruiseFlowGalPerSec: 0.098,
    maxFlowGalPerSec: 0.26
  },
  "238": {
    name: "Airbus A321-200",
    capacityGal: 7930,
    idleFlowGalPerSec: 0.026,
    cruiseFlowGalPerSec: 0.115,
    maxFlowGalPerSec: 0.29
  },
  // Wide-body Jet Airliners (Twin)
  "24": {
    name: "Boeing 777-200ER",
    capacityGal: 45220,
    idleFlowGalPerSec: 0.065,
    cruiseFlowGalPerSec: 0.35,
    maxFlowGalPerSec: 0.95
  },
  "25": {
    name: "Boeing 787-8 Dreamliner",
    capacityGal: 33340,
    idleFlowGalPerSec: 0.05,
    cruiseFlowGalPerSec: 0.26,
    maxFlowGalPerSec: 0.72
  },
  "235": {
    name: "Airbus A330-300",
    capacityGal: 25600,
    idleFlowGalPerSec: 0.052,
    cruiseFlowGalPerSec: 0.27,
    maxFlowGalPerSec: 0.75
  },
  "240": {
    name: "Airbus A350-900",
    capacityGal: 37200,
    idleFlowGalPerSec: 0.058,
    cruiseFlowGalPerSec: 0.29,
    maxFlowGalPerSec: 0.82
  },
  // Wide-body 4-Engine Airliners & Cargo
  "10": {
    name: "Boeing 747-400",
    capacityGal: 57285,
    idleFlowGalPerSec: 0.045,
    // per engine (4 engines total)
    cruiseFlowGalPerSec: 0.22,
    maxFlowGalPerSec: 0.65
  },
  "252": {
    name: "Airbus A380-800",
    capacityGal: 84600,
    idleFlowGalPerSec: 0.052,
    // per engine (4 engines total)
    cruiseFlowGalPerSec: 0.26,
    maxFlowGalPerSec: 0.78
  },
  "1002": {
    name: "Airbus A340-600",
    capacityGal: 51600,
    idleFlowGalPerSec: 0.04,
    cruiseFlowGalPerSec: 0.21,
    maxFlowGalPerSec: 0.62
  },
  "1023": {
    name: "McDonnell Douglas MD-11",
    capacityGal: 38615,
    idleFlowGalPerSec: 0.048,
    // per engine (3 engines)
    cruiseFlowGalPerSec: 0.24,
    maxFlowGalPerSec: 0.69
  },
  "2788": {
    name: "Antonov An-225 Mriya",
    capacityGal: 96e3,
    idleFlowGalPerSec: 0.042,
    // per engine (6 engines total)
    cruiseFlowGalPerSec: 0.24,
    maxFlowGalPerSec: 0.7
  },
  // Military / Supersonic Fighter Jets & Transports
  "3": {
    name: "Dassault Mirage 2000",
    capacityGal: 1050,
    idleFlowGalPerSec: 0.028,
    cruiseFlowGalPerSec: 0.14,
    maxFlowGalPerSec: 0.75
    // Full afterburner
  },
  "7": {
    name: "Supermarine Spitfire Mk IX",
    capacityGal: 102,
    idleFlowGalPerSec: 2e-3,
    cruiseFlowGalPerSec: 0.012,
    maxFlowGalPerSec: 0.028
  },
  "9": {
    name: "Major Tom (Hot Air Balloon)",
    capacityGal: 40,
    // Propane fuel equivalent
    idleFlowGalPerSec: 5e-4,
    cruiseFlowGalPerSec: 25e-4,
    maxFlowGalPerSec: 8e-3
  },
  "15": {
    name: "North American P-51D Mustang",
    capacityGal: 269,
    idleFlowGalPerSec: 35e-4,
    cruiseFlowGalPerSec: 0.016,
    maxFlowGalPerSec: 0.038
  },
  "18": {
    name: "General Dynamics F-16 Fighting Falcon",
    capacityGal: 1670,
    // 1070 gal internal + 600 gal external drop tanks
    idleFlowGalPerSec: 0.03,
    cruiseFlowGalPerSec: 0.15,
    maxFlowGalPerSec: 0.85
  },
  "20": {
    name: "Aérospatiale/BAC Concorde",
    capacityGal: 31080,
    idleFlowGalPerSec: 0.075,
    // per engine (4 Olympus 593)
    cruiseFlowGalPerSec: 0.55,
    maxFlowGalPerSec: 1.65
  },
  "27": {
    name: "Sukhoi Su-35 Flanker-E",
    capacityGal: 3040,
    idleFlowGalPerSec: 0.032,
    // per engine
    cruiseFlowGalPerSec: 0.16,
    maxFlowGalPerSec: 0.9
  },
  "29": {
    name: "Boeing F/A-18F Super Hornet",
    capacityGal: 1900,
    idleFlowGalPerSec: 0.029,
    cruiseFlowGalPerSec: 0.145,
    maxFlowGalPerSec: 0.82
  },
  "1024": {
    name: "McDonnell Douglas F-15 Eagle",
    capacityGal: 3500,
    idleFlowGalPerSec: 0.035,
    cruiseFlowGalPerSec: 0.18,
    maxFlowGalPerSec: 0.95
  },
  "2310": {
    name: "Grumman F-14 Tomcat",
    capacityGal: 2400,
    idleFlowGalPerSec: 0.032,
    cruiseFlowGalPerSec: 0.165,
    maxFlowGalPerSec: 0.88
  },
  "2364": {
    name: "Eurofighter Typhoon",
    capacityGal: 1750,
    idleFlowGalPerSec: 0.028,
    cruiseFlowGalPerSec: 0.145,
    maxFlowGalPerSec: 0.8
  },
  "2556": {
    name: "Fairchild Republic A-10 Thunderbolt II",
    capacityGal: 1600,
    idleFlowGalPerSec: 0.02,
    cruiseFlowGalPerSec: 0.095,
    maxFlowGalPerSec: 0.35
  },
  "2581": {
    name: "Lockheed Martin F-22 Raptor",
    capacityGal: 2600,
    idleFlowGalPerSec: 0.036,
    cruiseFlowGalPerSec: 0.17,
    maxFlowGalPerSec: 0.92
  },
  "2808": {
    name: "Mitsubishi A6M Zero",
    capacityGal: 135,
    idleFlowGalPerSec: 2e-3,
    cruiseFlowGalPerSec: 0.011,
    maxFlowGalPerSec: 0.025
  },
  "2857": {
    name: "Mikoyan MiG-29 Fulcrum",
    capacityGal: 1150,
    idleFlowGalPerSec: 0.027,
    cruiseFlowGalPerSec: 0.14,
    maxFlowGalPerSec: 0.78
  },
  "2948": {
    name: "Lockheed Martin F-35 Lightning II",
    capacityGal: 2700,
    idleFlowGalPerSec: 0.032,
    cruiseFlowGalPerSec: 0.155,
    maxFlowGalPerSec: 0.84
  },
  "2988": {
    name: "Sukhoi Su-27 Flanker",
    capacityGal: 3200,
    idleFlowGalPerSec: 0.033,
    cruiseFlowGalPerSec: 0.165,
    maxFlowGalPerSec: 0.91
  },
  "3591": {
    name: "Lockheed SR-71 Blackbird",
    capacityGal: 12200,
    idleFlowGalPerSec: 0.08,
    cruiseFlowGalPerSec: 0.65,
    maxFlowGalPerSec: 2.1
  },
  "3617": {
    name: "Saab JAS 39 Gripen",
    capacityGal: 900,
    idleFlowGalPerSec: 0.025,
    cruiseFlowGalPerSec: 0.125,
    maxFlowGalPerSec: 0.72
  },
  "4251": {
    name: "Messerschmitt Bf 109",
    capacityGal: 105,
    idleFlowGalPerSec: 2e-3,
    cruiseFlowGalPerSec: 0.013,
    maxFlowGalPerSec: 0.028
  },
  "5229": {
    name: "McDonnell Douglas F-4 Phantom II",
    capacityGal: 3300,
    idleFlowGalPerSec: 0.038,
    cruiseFlowGalPerSec: 0.19,
    maxFlowGalPerSec: 1.05
  },
  "5347": {
    name: "Northrop T-38 Talon",
    capacityGal: 580,
    idleFlowGalPerSec: 0.018,
    cruiseFlowGalPerSec: 0.085,
    maxFlowGalPerSec: 0.42
  },
  "5405": {
    name: "Dassault Rafale",
    capacityGal: 1800,
    idleFlowGalPerSec: 0.028,
    cruiseFlowGalPerSec: 0.145,
    maxFlowGalPerSec: 0.8
  },
  "5431": {
    name: "Sukhoi Su-57 Felon",
    capacityGal: 3300,
    idleFlowGalPerSec: 0.035,
    cruiseFlowGalPerSec: 0.175,
    maxFlowGalPerSec: 0.95
  },
  // Gliders (No fuel consumption)
  "11": {
    name: "Schleicher ASK 21 Glider",
    capacityGal: 0,
    idleFlowGalPerSec: 0,
    cruiseFlowGalPerSec: 0,
    maxFlowGalPerSec: 0
  },
  "41": {
    name: "DG Flugzeugbau DG-808S",
    capacityGal: 0,
    idleFlowGalPerSec: 0,
    cruiseFlowGalPerSec: 0,
    maxFlowGalPerSec: 0
  }
};
const CATEGORY_FUEL_PRESETS = {
  singleEngine: {
    name: "General Aviation (Single)",
    capacityGal: 55,
    idleFlowGalPerSec: 42e-5,
    cruiseFlowGalPerSec: 24e-4,
    maxFlowGalPerSec: 42e-4
  },
  twinPistonEngine: {
    name: "Twin Piston Aircraft",
    capacityGal: 160,
    idleFlowGalPerSec: 11e-4,
    cruiseFlowGalPerSec: 65e-4,
    maxFlowGalPerSec: 0.0125
  },
  twinTurboprop: {
    name: "Twin Turboprop",
    capacityGal: 450,
    idleFlowGalPerSec: 5e-3,
    cruiseFlowGalPerSec: 0.021,
    maxFlowGalPerSec: 0.042
  },
  turbopropCommuter: {
    name: "Turboprop Commuter",
    capacityGal: 1750,
    idleFlowGalPerSec: 95e-4,
    cruiseFlowGalPerSec: 0.048,
    maxFlowGalPerSec: 0.092
  },
  businessJet: {
    name: "Business Jet",
    capacityGal: 1200,
    idleFlowGalPerSec: 0.01,
    cruiseFlowGalPerSec: 0.05,
    maxFlowGalPerSec: 0.105
  },
  privateJet: {
    name: "Private Jet",
    capacityGal: 1200,
    idleFlowGalPerSec: 0.01,
    cruiseFlowGalPerSec: 0.05,
    maxFlowGalPerSec: 0.105
  },
  regionalJet: {
    name: "Regional Jet",
    capacityGal: 3200,
    idleFlowGalPerSec: 0.0155,
    cruiseFlowGalPerSec: 0.075,
    maxFlowGalPerSec: 0.165
  },
  twinjetNarrowBody: {
    name: "Narrow-body Jet Airliner",
    capacityGal: 6800,
    idleFlowGalPerSec: 0.0245,
    cruiseFlowGalPerSec: 0.105,
    maxFlowGalPerSec: 0.27
  },
  twinjetNarrowBody2: {
    name: "Narrow-body Jet Airliner",
    capacityGal: 6800,
    idleFlowGalPerSec: 0.0245,
    cruiseFlowGalPerSec: 0.105,
    maxFlowGalPerSec: 0.27
  },
  rearMountedTwinJet: {
    name: "Rear-mounted Twinjet",
    capacityGal: 3600,
    idleFlowGalPerSec: 0.016,
    cruiseFlowGalPerSec: 0.08,
    maxFlowGalPerSec: 0.18
  },
  twinjetWideBody: {
    name: "Wide-body Twin Jet",
    capacityGal: 38e3,
    idleFlowGalPerSec: 0.058,
    cruiseFlowGalPerSec: 0.3,
    maxFlowGalPerSec: 0.85
  },
  wideBody4Engine: {
    name: "Wide-body 4-Engine Heavy",
    capacityGal: 65e3,
    idleFlowGalPerSec: 0.048,
    cruiseFlowGalPerSec: 0.24,
    maxFlowGalPerSec: 0.7
  },
  narrowBody4Engine: {
    name: "Narrow-body 4-Engine",
    capacityGal: 22e3,
    idleFlowGalPerSec: 0.023,
    cruiseFlowGalPerSec: 0.11,
    maxFlowGalPerSec: 0.28
  },
  trijet: {
    name: "Trijet Airliner",
    capacityGal: 36e3,
    idleFlowGalPerSec: 0.046,
    cruiseFlowGalPerSec: 0.23,
    maxFlowGalPerSec: 0.65
  },
  heavyCargo: {
    name: "Heavy Cargo Transport",
    capacityGal: 8e4,
    idleFlowGalPerSec: 0.045,
    cruiseFlowGalPerSec: 0.25,
    maxFlowGalPerSec: 0.72
  },
  fighterJet: {
    name: "Fighter Jet",
    capacityGal: 1400,
    idleFlowGalPerSec: 0.03,
    cruiseFlowGalPerSec: 0.15,
    maxFlowGalPerSec: 0.85
  },
  fighter: {
    name: "Piston Fighter",
    capacityGal: 120,
    idleFlowGalPerSec: 22e-4,
    cruiseFlowGalPerSec: 0.013,
    maxFlowGalPerSec: 0.03
  },
  glider: {
    name: "Glider / Sailplane",
    capacityGal: 0,
    idleFlowGalPerSec: 0,
    cruiseFlowGalPerSec: 0,
    maxFlowGalPerSec: 0
  },
  default: {
    name: "Standard Aircraft",
    capacityGal: 2500,
    idleFlowGalPerSec: 0.012,
    cruiseFlowGalPerSec: 0.06,
    maxFlowGalPerSec: 0.14
  }
};
function getAircraftCategory(aircraftId, aircraftName) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const idStr = String(aircraftId);
  for (const [catName, idList] of Object.entries(groups)) {
    if (Array.isArray(idList) && idList.includes(idStr)) {
      return catName;
    }
  }
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  const name = aircraftName || ((_c = (_b = geofs == null ? void 0 : geofs.aircraftList) == null ? void 0 : _b[idStr]) == null ? void 0 : _c.name) || (String((_e = (_d = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _d.instance) == null ? void 0 : _e.id) === idStr ? (_h = (_g = (_f = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _f.instance) == null ? void 0 : _g.definition) == null ? void 0 : _h.name : "");
  if (name) {
    const nameLower = name.toLowerCase();
    if (nameLower.includes("fighter") || nameLower.includes("f-1") || nameLower.includes("f-2") || nameLower.includes("f-3") || nameLower.includes("f/a-18") || nameLower.includes("f-14") || nameLower.includes("f-15") || nameLower.includes("f-16") || nameLower.includes("f-22") || nameLower.includes("f-35") || nameLower.includes("f-4") || nameLower.includes("f-5") || nameLower.includes("mirage") || nameLower.includes("rafale") || nameLower.includes("typhoon") || nameLower.includes("eurofighter") || nameLower.includes("gripen") || nameLower.includes("mig-") || nameLower.includes("su-") || nameLower.includes("sukhoi") || nameLower.includes("harrier") || nameLower.includes("tornado") || nameLower.includes("a-10")) {
      return "fighterJet";
    }
    if (nameLower.includes("phenom") || nameLower.includes("citation") || nameLower.includes("learjet") || nameLower.includes("gulfstream") || nameLower.includes("challenger") || nameLower.includes("global express") || nameLower.includes("falcon") || nameLower.includes("hawker") || nameLower.includes("hondajet") || nameLower.includes("pc-24") || nameLower.includes("business") || nameLower.includes("bizjet")) {
      return "businessJet";
    }
    if (nameLower.includes("an-124") || nameLower.includes("an-225") || nameLower.includes("mriya") || nameLower.includes("beluga") || nameLower.includes("c-5") || nameLower.includes("c-17") || nameLower.includes("cargo") && (nameLower.includes("747") || nameLower.includes("777"))) {
      return "heavyCargo";
    }
    if (nameLower.includes("747") || nameLower.includes("380")) {
      return "wideBody4Engine";
    }
    if (nameLower.includes("777") || nameLower.includes("787") || nameLower.includes("350") || nameLower.includes("330") || nameLower.includes("340") || nameLower.includes("dc-10") || nameLower.includes("md-11")) {
      return "twinjetWideBody";
    }
    if (nameLower.includes("737") || nameLower.includes("320") || nameLower.includes("321") || nameLower.includes("319") || nameLower.includes("757") || nameLower.includes("727") || nameLower.includes("717") || nameLower.includes("md-8") || nameLower.includes("c919") || nameLower.includes("airliner")) {
      return "twinjetNarrowBody";
    }
    if (nameLower.includes("crj") || nameLower.includes("erj") || nameLower.includes("e-jet") || nameLower.includes("e170") || nameLower.includes("e175") || nameLower.includes("e190") || nameLower.includes("e195") || nameLower.includes("a220") || nameLower.includes("superjet") || nameLower.includes("regional")) {
      return "regionalJet";
    }
    if (nameLower.includes("atr") || nameLower.includes("dash 8") || nameLower.includes("q400") || nameLower.includes("king air") || nameLower.includes("saab") || nameLower.includes("twin otter") || nameLower.includes("commuter") || nameLower.includes("turboprop")) {
      return "turbopropCommuter";
    }
    if (nameLower.includes("cessna") || nameLower.includes("cub") || nameLower.includes("piper") || nameLower.includes("bonanza") || nameLower.includes("baron") || nameLower.includes("cirrus") || nameLower.includes("extra") || nameLower.includes("prop")) {
      return "singleEngine";
    }
  }
  return "default";
}
function getAircraftFuelPreset(aircraftId, fallbackCategory, aircraftMassKg) {
  var _a, _b, _c;
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  if (aircraftId !== void 0 && aircraftId !== null) {
    const idStr = String(aircraftId);
    const liveName = (_c = (_b = geofs == null ? void 0 : geofs.aircraftList) == null ? void 0 : _b[idStr]) == null ? void 0 : _c.name;
    if (AIRCRAFT_FUEL_PRESETS[idStr]) {
      return {
        ...AIRCRAFT_FUEL_PRESETS[idStr],
        id: idStr,
        name: liveName || AIRCRAFT_FUEL_PRESETS[idStr].name
      };
    }
    const detectedCategory = getAircraftCategory(idStr, liveName);
    if (detectedCategory && CATEGORY_FUEL_PRESETS[detectedCategory]) {
      return {
        ...CATEGORY_FUEL_PRESETS[detectedCategory],
        id: idStr,
        category: detectedCategory,
        name: liveName || CATEGORY_FUEL_PRESETS[detectedCategory].name
      };
    }
  }
  const mass = aircraftMassKg || 2e3;
  const estCapacityGal = Math.max(20, Math.round(mass * 0.21));
  const estIdleFlow = Math.max(3e-4, estCapacityGal * 6e-6);
  const estCruiseFlow = Math.max(15e-4, estCapacityGal * 35e-6);
  const estMaxFlow = estCruiseFlow * 2.5;
  return {
    name: "Custom Aircraft",
    capacityGal: estCapacityGal,
    idleFlowGalPerSec: estIdleFlow,
    cruiseFlowGalPerSec: estCruiseFlow,
    maxFlowGalPerSec: estMaxFlow
  };
}
const log$l = Logger.create("FuelEngine");
const FUEL_INSTRUMENT_NAME = "efiFuelGauge";
const _FuelEngine = class _FuelEngine {
  /**
   * Birebir Orijinal GeoFS Flight Assistant SVG Fuel Face
   */
  static createFuelFaceSVG() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "200");
    svg.setAttribute("height", "200");
    svg.setAttribute("viewBox", "0 0 200 200");
    const cx = 100;
    const cy = 100;
    const radius = 88;
    const arcWidth = 10;
    const arcs = [
      { start: 0, end: 10, color: "#ff0000" },
      { start: 10, end: 40, color: "#ff8800" },
      { start: 40, end: 75, color: "#ffdd00" },
      { start: 75, end: 100, color: "#00ff00" }
    ];
    const percentToAngle = (percent) => {
      return -135 + percent / 100 * 270;
    };
    const createArcPath = (startPercent, endPercent, r) => {
      const startAngle = percentToAngle(startPercent) * Math.PI / 180;
      const endAngle = percentToAngle(endPercent) * Math.PI / 180;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
    };
    let svgContent = '<g transform="rotate(270 100 100)">';
    for (const arc of arcs) {
      svgContent += `<path d="${createArcPath(
        arc.start,
        arc.end,
        radius
      )}" fill="none" stroke="${arc.color}" stroke-width="${arcWidth}" stroke-linecap="butt" opacity="0.9"/>`;
    }
    for (let percent = 0; percent <= 100; percent += 2) {
      const angle = percentToAngle(percent) * Math.PI / 180;
      const isMajor = percent % 10 === 0;
      const outerRadius = radius - arcWidth / 2 - 2;
      const innerRadius = isMajor ? outerRadius - 10 : outerRadius - 4;
      const x1 = cx + innerRadius * Math.cos(angle);
      const y1 = cy + innerRadius * Math.sin(angle);
      const x2 = cx + outerRadius * Math.cos(angle);
      const y2 = cy + outerRadius * Math.sin(angle);
      const strokeWidth = isMajor ? 3 : 1;
      const strokeColor = isMajor ? "#ffffff" : "#aaaaaa";
      svgContent += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeColor}" stroke-width="${strokeWidth}"/>`;
    }
    for (let percent = 0; percent <= 100; percent += 10) {
      const angle = percentToAngle(percent) * Math.PI / 180;
      const labelRadius = radius - arcWidth / 2 - 22;
      const x = cx + labelRadius * Math.cos(angle);
      const y = cy + labelRadius * Math.sin(angle);
      let label = String(percent);
      if (percent === 0) label = "E";
      else if (percent === 100) label = "F";
      svgContent += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-size="12" font-family="Arial" font-weight="bold" transform="rotate(-270 ${x} ${y})">${label}</text>`;
    }
    svgContent += "</g>";
    svgContent += '<text x="100" y="90" text-anchor="middle" fill="#ffffff" font-size="16" font-family="Arial" font-weight="bold">FUEL</text>';
    svgContent += '<text x="100" y="120" text-anchor="middle" fill="#ffffff" font-size="10" font-family="Arial">PERCENT</text>';
    const innerR = 20;
    const centerX = 100;
    const centerY = 160;
    const innerCirc = (2 * Math.PI * innerR).toFixed(3);
    const tickOuterR = innerR + 8;
    const frameR = tickOuterR + 2;
    svgContent += `<circle cx="${centerX}" cy="${centerY}" r="${frameR}" fill="none" stroke="#333" stroke-width="2"/>`;
    svgContent += `<circle cx="${centerX}" cy="${centerY}" r="${innerR}" fill="none" stroke="#00ff88" stroke-width="3" stroke-linecap="round" transform="rotate(-90 ${centerX} ${centerY})" stroke-dasharray="${innerCirc}" stroke-dashoffset="${innerCirc}"/>`;
    for (let i = 0; i <= 14; i++) {
      const value = i * 0.2;
      const isMajor = Math.abs(value - Math.round(value)) < 1e-6 && (value === 0 || value === 1 || value === 2);
      const angleDeg = value * 120 - 90;
      const angle = angleDeg * Math.PI / 180;
      const outerR = innerR + 6;
      const innerTickR = isMajor ? outerR - 8 : outerR - 4;
      const x1 = centerX + outerR * Math.cos(angle);
      const y1 = centerY + outerR * Math.sin(angle);
      const x2 = centerX + innerTickR * Math.cos(angle);
      const y2 = centerY + innerTickR * Math.sin(angle);
      svgContent += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffffff" stroke-width="${isMajor ? 2 : 1}"/>`;
      if (isMajor) {
        const lx = centerX + (innerTickR - 8) * Math.cos(angle);
        const ly = centerY + (innerTickR - 8) * Math.sin(angle) + 2;
        svgContent += `<text x="${lx}" y="${ly}" text-anchor="middle" fill="#ffffff" font-size="10" font-family="Arial">${Math.round(value)}</text>`;
      }
    }
    svg.innerHTML = svgContent;
    return svg;
  }
  static getInstrumentDefinition() {
    const fuelFaceSVG = this.createFuelFaceSVG();
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(fuelFaceSVG);
    const fuelFaceBase64 = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgString)));
    return {
      name: FUEL_INSTRUMENT_NAME,
      container: ".geofs-instruments-container",
      compositors: "canvas,css",
      stackX: true,
      group: "all",
      visibility: true,
      animations: [{ value: "view", type: "show", notEq: "cockpit" }],
      overlay: {
        url: "images/instruments/background.png",
        class: "geofs-instrument-background geofs-fuel-gauge",
        size: { x: 200, y: 200 },
        anchor: { x: 100, y: 100 },
        position: { x: 100, y: 100 },
        rescale: true,
        rescalePosition: true,
        overlays: [
          {
            url: fuelFaceBase64,
            anchor: { x: 100, y: 100 },
            size: { x: 200, y: 200 },
            position: { x: 0, y: 0 }
          },
          {
            animations: [
              {
                type: "rotate",
                value: "fuelPercentage",
                ratio: -2.7,
                offset: 135,
                min: 0,
                max: 100
              }
            ],
            url: "images/instruments/airspeed-hand.png",
            anchor: { x: 10, y: 34 },
            size: { x: 20, y: 120 },
            position: { x: 0, y: 0 },
            class: "geofs-fuel-needle"
          },
          {
            animations: [
              {
                type: "rotate",
                value: "fuelConsumption",
                ratio: -120,
                min: 0
              }
            ],
            url: "images/instruments/mach-hand.png",
            anchor: { x: 5, y: 5 },
            size: { x: 11, y: 31 },
            position: { x: 0, y: -60 },
            class: "geofs-fuel-consumption-needle"
          }
        ]
      },
      onInit: () => _FuelEngine.updateAnimationValues()
    };
  }
  static async loadSettings() {
    try {
      const savedCapacity = await Storage.get(this.STORAGE_KEYS.capacityMultiplier);
      const savedConsumption = await Storage.get(this.STORAGE_KEYS.consumptionMultiplier);
      if (typeof savedCapacity === "number" && Math.abs(savedCapacity - 0.6349575) > 1e-3) {
        this.capacityMultiplier = Math.max(0.5, Math.min(2, savedCapacity));
      } else {
        this.capacityMultiplier = 1;
      }
      if (typeof savedConsumption === "number" && Math.abs(savedConsumption - 0.05) > 1e-3) {
        this.consumptionMultiplier = Math.max(0.2, Math.min(3, savedConsumption));
      } else {
        this.consumptionMultiplier = 1;
      }
    } catch (error) {
      log$l.error("Failed to load fuel settings:", error);
    }
  }
  static saveSettings() {
    try {
      Storage.write(this.STORAGE_KEYS.capacityMultiplier, this.capacityMultiplier);
      Storage.write(this.STORAGE_KEYS.consumptionMultiplier, this.consumptionMultiplier);
    } catch (error) {
      log$l.error("Failed to save fuel settings:", error);
    }
  }
  static saveFuelState() {
    try {
      Storage.write(this.STORAGE_KEYS.fuelPercentage, this.fuelPercentage);
      Storage.write(this.STORAGE_KEYS.aircraftId, this.currentAircraftId);
      Storage.write(this.STORAGE_KEYS.isActive, this.isActive);
    } catch (error) {
      log$l.error("Failed to save fuel state:", error);
    }
  }
  static async loadFuelState(currentId) {
    try {
      const savedPercentage = await Storage.get(this.STORAGE_KEYS.fuelPercentage);
      const savedAircraftId = await Storage.get(this.STORAGE_KEYS.aircraftId);
      const savedIsActive = await Storage.get(this.STORAGE_KEYS.isActive);
      if (savedAircraftId !== currentId && savedAircraftId !== void 0) {
        return { percentage: 100, isActive: savedIsActive === true };
      }
      return {
        percentage: typeof savedPercentage === "number" ? savedPercentage : 100,
        isActive: savedIsActive === true
      };
    } catch (error) {
      log$l.error("Failed to load fuel state:", error);
      return { percentage: 100, isActive: false };
    }
  }
  static setCapacityMultiplier(value) {
    this.capacityMultiplier = Math.max(0.5, Math.min(2, value));
    this.saveSettings();
    this.recalculateCapacity();
  }
  static setConsumptionMultiplier(value) {
    this.consumptionMultiplier = Math.max(0.2, Math.min(3, value));
    this.saveSettings();
  }
  static recalculateCapacity() {
    var _a, _b, _c;
    const aircraft = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
    if (!aircraft) return;
    const aircraftMass = Number((_c = aircraft.definition) == null ? void 0 : _c.mass) || 1e3;
    this.currentPreset = getAircraftFuelPreset(aircraft.id, void 0, aircraftMass);
    const baseMass = Number(AircraftSetupStore.getDefinitionDefault("mass")) || aircraftMass;
    const massRatio = baseMass > 0 ? aircraftMass / baseMass : 1;
    const baseCapacity = this.currentPreset.capacityGal > 0 ? this.currentPreset.capacityGal : Math.round(aircraftMass * this.KG_TO_GAL * 0.25);
    this.fuelCapacityGal = Math.max(1, Math.round(baseCapacity * massRatio * this.capacityMultiplier * 10) / 10);
    const oldPercentage = this.fuelPercentage;
    this.currentFuelGal = this.fuelCapacityGal * oldPercentage / 100;
  }
  static async initialize() {
    var _a, _b, _c;
    try {
      const aircraft = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
      const aircraftMass = ((_c = aircraft == null ? void 0 : aircraft.definition) == null ? void 0 : _c.mass) || 1500;
      this.lastAircraftMassKg = aircraftMass;
      await this.loadSettings();
      this.recalculateCapacity();
      this.currentAircraftId = (aircraft == null ? void 0 : aircraft.id) || 0;
      const savedState = await this.loadFuelState(this.currentAircraftId);
      this.fuelPercentage = savedState.percentage;
      this.currentFuelGal = this.fuelCapacityGal * savedState.percentage / 100;
      this.lastUpdateTime = Date.now();
      this.isActive = true;
      this.createFuelIndicator();
    } catch (error) {
      log$l.error("Fuel initialization failed:", error);
    }
  }
  static createFuelIndicator() {
    if (this.creatingGauge) return;
    this.creatingGauge = true;
    const tryRegister = (attempts) => {
      try {
        const instruments = unsafeWindow.instruments;
        if (!instruments || !instruments.definitions) {
          if (attempts > 0) {
            setTimeout(() => tryRegister(attempts - 1), 500);
          } else {
            this.creatingGauge = false;
          }
          return;
        }
        InstrumentManager.init();
        InstrumentManager.registerDefinition(this.getInstrumentDefinition());
        InstrumentManager.activateInstrument(FUEL_INSTRUMENT_NAME);
        this.updateAnimationValues();
        log$l.info("Fuel indicator successfully attached to GeoFS cockpit!");
      } catch (e) {
        log$l.error("Failed to create fuel indicator:", e);
      } finally {
        this.creatingGauge = false;
      }
    };
    tryRegister(10);
  }
  static async activate() {
    this.isActive = true;
    this.createFuelIndicator();
    this.saveFuelState();
    log$l.info("FuelEngine activated");
  }
  static deactivate() {
    this.isActive = false;
    InstrumentManager.deactivateInstrument(FUEL_INSTRUMENT_NAME);
    this.saveFuelState();
    log$l.info("FuelEngine deactivated");
  }
  static checkAircraftChange() {
    var _a, _b, _c;
    const aircraft = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
    if (!aircraft) return;
    const currentId = aircraft.id || 0;
    if (currentId !== this.currentAircraftId && this.currentAircraftId !== -1) {
      setTimeout(() => this.initialize(), 500);
      return;
    }
    const aircraftMass = ((_c = aircraft.definition) == null ? void 0 : _c.mass) || 0;
    if (this.lastAircraftMassKg !== null && aircraftMass !== this.lastAircraftMassKg) {
      this.recalculateCapacity();
      this.lastAircraftMassKg = aircraftMass;
    }
  }
  static tickUpdate(deltaTime) {
    var _a, _b, _c, _d;
    if (!this.isActive) return;
    const geofs = unsafeWindow.geofs;
    if (!geofs || isGeoFSPaused(geofs)) return;
    const aircraft = (_a = geofs.aircraft) == null ? void 0 : _a.instance;
    if (!aircraft || !aircraft.engines || !Array.isArray(aircraft.engines) || aircraft.engines.length === 0) {
      return;
    }
    if (!this.currentPreset) {
      this.recalculateCapacity();
    }
    const preset = this.currentPreset || getAircraftFuelPreset(aircraft.id, void 0, (_b = aircraft.definition) == null ? void 0 : _b.mass);
    if (preset.capacityGal <= 0) {
      this.consumptionRateGalPerSec = 0;
      this.updateAnimationValues();
      return;
    }
    let totalConsumptionGalPerSec = 0;
    const throttleVal = ((_d = (_c = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _c.values) == null ? void 0 : _d.throttle) ?? 0;
    for (let i = 0; i < aircraft.engines.length; i++) {
      const engine = aircraft.engines[i];
      const rpm = Math.abs((engine == null ? void 0 : engine.rpm) || 0);
      const minRPM = (engine == null ? void 0 : engine.minRPM) || (engine == null ? void 0 : engine.idleRPM) || 500;
      const isRunning = rpm > Math.min(50, minRPM * 0.1);
      if (!isRunning) continue;
      const currentThrust = Math.abs((engine == null ? void 0 : engine.currentThrust) ?? 0);
      const maxThrust = Math.abs((engine == null ? void 0 : engine.thrust) ?? 1);
      const thrustFraction = maxThrust > 10 ? Math.min(1, currentThrust / maxThrust) : Math.min(1, throttleVal);
      const rpmIdleRatio = Math.max(0.3, Math.min(1.3, rpm / Math.max(100, minRPM)));
      const engineConsumptionMultiplier = typeof (engine == null ? void 0 : engine.consumption) === "number" && engine.consumption > 0 ? engine.consumption : 1;
      const perEngineIdleFlow = preset.idleFlowGalPerSec * this.consumptionMultiplier * engineConsumptionMultiplier * rpmIdleRatio;
      const perEngineMaxFlow = preset.maxFlowGalPerSec * this.consumptionMultiplier * engineConsumptionMultiplier;
      const thrustFlow = thrustFraction * Math.max(0, perEngineMaxFlow - perEngineIdleFlow);
      const perEngineGalPerSec = perEngineIdleFlow + thrustFlow;
      totalConsumptionGalPerSec += perEngineGalPerSec;
    }
    this.consumptionRateGalPerSec = totalConsumptionGalPerSec;
    this.updateAnimationValues();
    if (this.fuelPercentage > 0) {
      const consumedFuel = this.consumptionRateGalPerSec * deltaTime;
      this.currentFuelGal = Math.max(0, this.currentFuelGal - consumedFuel);
      this.fuelPercentage = this.currentFuelGal / Math.max(1, this.fuelCapacityGal) * 100;
    }
    if (this.fuelPercentage <= 0) {
      this.onFuelEmpty();
    }
  }
  static updateAnimationValues() {
    var _a;
    const geofs = unsafeWindow.geofs;
    if ((_a = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _a.values) {
      geofs.animation.values.fuelPercentage = this.fuelPercentage;
      geofs.animation.values.fuelConsumption = this.consumptionRateGalPerSec;
    }
  }
  static refuel(percentage = 100) {
    var _a;
    percentage = Math.max(0, Math.min(100, percentage));
    this.fuelPercentage = percentage;
    this.currentFuelGal = this.fuelCapacityGal * percentage / 100;
    const geofs = unsafeWindow.geofs;
    const aircraft = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
    if (aircraft && this.fuelPercentage > 0 && aircraft.crashed) {
      aircraft.crashed = false;
    }
    this.saveFuelState();
    this.updateAnimationValues();
    log$l.info(`Refueled aircraft to ${percentage}% (${this.currentFuelGal.toFixed(1)} gal)`);
  }
  static onFuelEmpty() {
    var _a;
    const geofs = unsafeWindow.geofs;
    const aircraft = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
    if (aircraft) {
      aircraft.crashed = true;
      if (typeof aircraft.stopEngine === "function") {
        aircraft.stopEngine();
      }
    }
  }
  static getStatus() {
    return {
      isActive: this.isActive,
      percentage: this.fuelPercentage,
      currentGal: this.currentFuelGal,
      capacityGal: this.fuelCapacityGal,
      consumptionRateGalPerSec: this.consumptionRateGalPerSec
    };
  }
};
__publicField(_FuelEngine, "isActive", false);
__publicField(_FuelEngine, "fuelPercentage", 100);
__publicField(_FuelEngine, "fuelCapacityGal", 0);
__publicField(_FuelEngine, "currentFuelGal", 0);
__publicField(_FuelEngine, "consumptionRateGalPerSec", 0);
__publicField(_FuelEngine, "KG_TO_GAL", 0.330215);
__publicField(_FuelEngine, "lastAircraftMassKg", null);
__publicField(_FuelEngine, "currentAircraftId", -1);
__publicField(_FuelEngine, "lastUpdateTime", 0);
__publicField(_FuelEngine, "capacityMultiplier", 1);
__publicField(_FuelEngine, "consumptionMultiplier", 1);
__publicField(_FuelEngine, "currentPreset", null);
__publicField(_FuelEngine, "creatingGauge", false);
__publicField(_FuelEngine, "STORAGE_KEYS", {
  fuelPercentage: "fuel_system_percentage",
  aircraftId: "fuel_system_aircraft_id",
  isActive: "fuel_system_is_active",
  capacityMultiplier: "fuel_system_capacity_multiplier",
  consumptionMultiplier: "fuel_system_consumption_multiplier"
});
let FuelEngine = _FuelEngine;
var _tmpl$$u = /* @__PURE__ */ template(`<div class="p-4 font-sans">`), _tmpl$2$7 = /* @__PURE__ */ template(`<div class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4"><p class="text-sm text-yellow-700 dark:text-yellow-300 font-medium">⚠️ Fuel System Inactive</p><p class="text-xs text-yellow-600 dark:text-yellow-400 mt-1">Enable Fuel System in the <strong>Settings</strong> tab.`), _tmpl$3$7 = /* @__PURE__ */ template(`<div class="bg-red-50 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700 rounded-lg p-6 text-center"><div class="flex flex-col items-center gap-3"><div class=text-5xl>⚠️</div><h3 class="text-xl font-bold text-red-800 dark:text-red-200">Engine Not Detected</h3><p class="text-base text-red-700 dark:text-red-300 max-w-md">No engines found on this aircraft. Fuel system requires an engine to operate.`), _tmpl$4$6 = /* @__PURE__ */ template(`<div class="bg-gray-800 dark:bg-black/70 p-4 rounded-lg space-y-6"><div><h3 class="text-base font-semibold text-white mb-4">Current Fuel Status</h3><div class=space-y-3><div class="flex justify-between items-center text-sm text-gray-300"><span>Fuel Level</span><span>%</span></div><div class="w-full bg-gray-700 rounded-full h-2.5"><div></div></div></div><div class="grid grid-cols-2 gap-3 mt-4"><div class="bg-gray-900/70 p-3 rounded-md"><p class="text-xs text-gray-400">Current Fuel</p><p class="font-display text-xl text-white"> <span class="text-base text-gray-400">gal</span></p></div><div class="bg-gray-900/70 p-3 rounded-md"><p class="text-xs text-gray-400">Capacity</p><p class="font-display text-xl text-white"> <span class="text-base text-gray-400">gal</span></p></div><div class="bg-gray-900/70 p-3 rounded-md"><p class="text-xs text-gray-400">Consumption</p><p class="font-display text-xl text-white"> <span class="text-base text-gray-400">gal/s</span></p></div><div class="bg-gray-900/70 p-3 rounded-md"><p class="text-xs text-gray-400">Est. Time</p><p class="font-display text-xl text-white">`), _tmpl$5$6 = /* @__PURE__ */ template(`<div class="bg-gray-800 dark:bg-black/70 p-4 rounded-lg mt-4"><h3 class="text-base font-semibold text-white mb-3">Refuel Aircraft`), _tmpl$6$6 = /* @__PURE__ */ template(`<span class="text-base text-gray-400">min`), _tmpl$7$6 = /* @__PURE__ */ template(`<div class="space-y-3 mb-4"><div class="bg-yellow-900/30 border border-yellow-500/50 rounded-lg p-3"><div class="flex items-center text-yellow-400 font-semibold text-sm">Refueling Safety Requirements</div><div class="text-yellow-200/80 mt-2 ml-1 text-sm space-y-1"><p class=text-yellow-200>`), _tmpl$8$6 = /* @__PURE__ */ template(`<div class="mt-3 space-y-2 ml-1"><div><span></span><span>Engage parking brakes</span></div><div><span></span><span>Stop completely</span></div><div><span></span><span>Turn off engines (Press E)`), _tmpl$9$5 = /* @__PURE__ */ template(`<div class="space-y-3 mb-4"><div class="bg-green-900/30 border border-green-500/50 rounded-lg p-3"><div class="flex items-center text-green-400 font-semibold text-sm">Ready for Refuel`), _tmpl$10$4 = /* @__PURE__ */ template(`<div class="grid grid-cols-4 gap-2 mb-4"><button class="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors text-sm">25%</button><button class="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors text-sm">50%</button><button class="px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors text-sm">75%</button><button class="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors text-sm">100%`), _tmpl$11$4 = /* @__PURE__ */ template(`<div class=space-y-2><label class="block text-sm font-medium text-gray-300">Custom Amount`), _tmpl$12$3 = /* @__PURE__ */ template(`<div class="bg-red-900/30 border border-red-500/50 rounded-lg p-4 mt-4"><div class="flex items-center text-red-400 font-semibold text-sm">LOW FUEL WARNING</div><p class="text-sm text-red-300/80 mt-1 ml-1">Fuel level is critically low. Consider refueling soon.`);
const renderFuelTab = async () => {
  return await new Promise((resolve, reject) => {
    try {
      const [isSystemActive, setIsSystemActive] = createSignal(FuelEngine.isActive);
      const [currentFuel, setCurrentFuel] = createSignal(FuelEngine.fuelPercentage);
      const [fuelGal, setFuelGal] = createSignal(FuelEngine.currentFuelGal);
      const [capacityGal, setCapacityGal] = createSignal(FuelEngine.fuelCapacityGal);
      const [consumptionRateGal, setConsumptionRateGal] = createSignal(FuelEngine.consumptionRateGalPerSec);
      const [hasEngines, setHasEngines] = createSignal(true);
      const [canRefuel, setCanRefuel] = createSignal(false);
      const [refuelConditions, setRefuelConditions] = createSignal({
        onGround: false,
        brakesOn: false,
        lowSpeed: false,
        enginesOff: false
      });
      const checkRefuelConditions = () => {
        var _a, _b, _c;
        const aircraft = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
        if (!aircraft) return;
        const conditions = {
          onGround: aircraft.groundContact === true,
          brakesOn: aircraft.brakesOn === true,
          lowSpeed: (aircraft.groundSpeed || 0) < 0.5,
          enginesOff: !((_c = aircraft.engine) == null ? void 0 : _c.on)
        };
        setRefuelConditions(conditions);
        const allConditionsMet = Object.values(conditions).every((c) => c === true);
        setCanRefuel(allConditionsMet);
      };
      const updateInterval = setInterval(() => {
        var _a, _b;
        if (FuelEngine.isActive) {
          setCurrentFuel(FuelEngine.fuelPercentage);
          setFuelGal(FuelEngine.currentFuelGal);
          setCapacityGal(FuelEngine.fuelCapacityGal);
          setConsumptionRateGal(FuelEngine.consumptionRateGalPerSec);
          setIsSystemActive(true);
          checkRefuelConditions();
          const aircraft = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
          setHasEngines(!!((aircraft == null ? void 0 : aircraft.engines) && aircraft.engines.length > 0));
        } else {
          setIsSystemActive(false);
        }
      }, 500);
      setTimeout(() => {
        return () => clearInterval(updateInterval);
      }, 0);
      let refuelTimeout = null;
      const doRefuel = (percent) => {
        const p = Math.max(0, Math.min(100, Math.round(percent)));
        FuelEngine.refuel(p);
        setCurrentFuel(FuelEngine.fuelPercentage);
        setFuelGal(FuelEngine.currentFuelGal);
      };
      const refuelToPercentage = (percent, immediate = false) => {
        setCurrentFuel(percent);
        if (refuelTimeout) {
          clearTimeout(refuelTimeout);
          refuelTimeout = null;
        }
        if (immediate) {
          doRefuel(percent);
          return;
        }
        refuelTimeout = window.setTimeout(() => {
          doRefuel(percent);
          refuelTimeout = null;
        }, 250);
      };
      const response = [(() => {
        var _el$ = _tmpl$$u();
        insert(_el$, (() => {
          var _c$ = memo(() => !!!isSystemActive());
          return () => _c$() ? _tmpl$2$7() : memo(() => !!!hasEngines())() ? _tmpl$3$7() : [(() => {
            var _el$4 = _tmpl$4$6(), _el$5 = _el$4.firstChild, _el$6 = _el$5.firstChild, _el$7 = _el$6.nextSibling, _el$8 = _el$7.firstChild, _el$9 = _el$8.firstChild, _el$10 = _el$9.nextSibling, _el$11 = _el$10.firstChild, _el$12 = _el$8.nextSibling, _el$13 = _el$12.firstChild, _el$14 = _el$7.nextSibling, _el$15 = _el$14.firstChild, _el$16 = _el$15.firstChild, _el$17 = _el$16.nextSibling, _el$18 = _el$17.firstChild, _el$19 = _el$15.nextSibling, _el$20 = _el$19.firstChild, _el$21 = _el$20.nextSibling, _el$22 = _el$21.firstChild, _el$23 = _el$19.nextSibling, _el$24 = _el$23.firstChild, _el$25 = _el$24.nextSibling, _el$26 = _el$25.firstChild, _el$27 = _el$23.nextSibling, _el$28 = _el$27.firstChild, _el$29 = _el$28.nextSibling;
            insert(_el$10, () => currentFuel().toFixed(1), _el$11);
            insert(_el$17, () => fuelGal().toFixed(1), _el$18);
            insert(_el$21, () => capacityGal().toFixed(1), _el$22);
            insert(_el$25, () => consumptionRateGal().toFixed(3), _el$26);
            insert(_el$29, (() => {
              var _c$2 = memo(() => consumptionRateGal() >= 1e-4);
              return () => _c$2() ? [memo(() => Math.floor(fuelGal() / consumptionRateGal() / 60)), " ", _tmpl$6$6()] : "∞";
            })());
            createRenderEffect((_p$) => {
              var _v$ = `font-display ${currentFuel() > 75 ? "text-green-400" : currentFuel() > 40 ? "text-yellow-400" : currentFuel() > 10 ? "text-orange-400" : "text-red-400"}`, _v$2 = `h-2.5 rounded-full transition-all duration-300 ${currentFuel() > 75 ? "bg-green-500" : currentFuel() > 40 ? "bg-yellow-500" : currentFuel() > 10 ? "bg-orange-500" : "bg-red-500"}`, _v$3 = `width: ${currentFuel()}%`;
              _v$ !== _p$.e && className(_el$10, _p$.e = _v$);
              _v$2 !== _p$.t && className(_el$13, _p$.t = _v$2);
              _p$.a = style(_el$13, _v$3, _p$.a);
              return _p$;
            }, {
              e: void 0,
              t: void 0,
              a: void 0
            });
            return _el$4;
          })(), (() => {
            var _el$30 = _tmpl$5$6(), _el$31 = _el$30.firstChild;
            insert(_el$30, (() => {
              var _c$3 = memo(() => !!!canRefuel());
              return () => _c$3() ? (() => {
                var _el$33 = _tmpl$7$6(), _el$34 = _el$33.firstChild, _el$35 = _el$34.firstChild, _el$36 = _el$35.firstChild, _el$37 = _el$35.nextSibling, _el$38 = _el$37.firstChild;
                insert(_el$35, createComponent(WarningAmber, {
                  "class": "w-5 h-5 mr-2",
                  fill: "currentColor"
                }), _el$36);
                insert(_el$38, () => !refuelConditions().onGround ? "Land the aircraft first." : "Complete safety checks:");
                insert(_el$34, (() => {
                  var _c$4 = memo(() => !!refuelConditions().onGround);
                  return () => _c$4() && (() => {
                    var _el$39 = _tmpl$8$6(), _el$40 = _el$39.firstChild, _el$41 = _el$40.firstChild, _el$42 = _el$40.nextSibling, _el$43 = _el$42.firstChild, _el$44 = _el$42.nextSibling, _el$45 = _el$44.firstChild;
                    insert(_el$41, () => refuelConditions().brakesOn ? "✓" : "→");
                    insert(_el$43, () => refuelConditions().lowSpeed ? "✓" : "→");
                    insert(_el$45, () => refuelConditions().enginesOff ? "✓" : "→");
                    createRenderEffect((_p$) => {
                      var _v$4 = `flex items-center gap-2 text-sm ${refuelConditions().brakesOn ? "text-green-400" : "text-yellow-300"}`, _v$5 = `flex items-center gap-2 text-sm ${refuelConditions().lowSpeed ? "text-green-400" : "text-yellow-300"}`, _v$6 = `flex items-center gap-2 text-sm ${refuelConditions().enginesOff ? "text-green-400" : "text-yellow-300"}`;
                      _v$4 !== _p$.e && className(_el$40, _p$.e = _v$4);
                      _v$5 !== _p$.t && className(_el$42, _p$.t = _v$5);
                      _v$6 !== _p$.a && className(_el$44, _p$.a = _v$6);
                      return _p$;
                    }, {
                      e: void 0,
                      t: void 0,
                      a: void 0
                    });
                    return _el$39;
                  })();
                })(), null);
                return _el$33;
              })() : [(() => {
                var _el$46 = _tmpl$9$5(), _el$47 = _el$46.firstChild, _el$48 = _el$47.firstChild, _el$49 = _el$48.firstChild;
                insert(_el$48, createComponent(CheckCircle, {
                  "class": "w-5 h-5 mr-2",
                  fill: "currentColor"
                }), _el$49);
                return _el$46;
              })(), (() => {
                var _el$50 = _tmpl$10$4(), _el$51 = _el$50.firstChild, _el$52 = _el$51.nextSibling, _el$53 = _el$52.nextSibling, _el$54 = _el$53.nextSibling;
                _el$51.$$click = () => refuelToPercentage(25, true);
                _el$52.$$click = () => refuelToPercentage(50, true);
                _el$53.$$click = () => doRefuel(75);
                _el$54.$$click = () => doRefuel(100);
                return _el$50;
              })(), (() => {
                var _el$55 = _tmpl$11$4(), _el$56 = _el$55.firstChild;
                insert(_el$55, createComponent(Input, {
                  type: "range",
                  name: "fuel_custom",
                  min: 0,
                  max: 100,
                  step: 0.1,
                  get value() {
                    return currentFuel();
                  },
                  onChange: (v) => setCurrentFuel(v),
                  onApply: (v) => doRefuel(v),
                  debounceApply: 250,
                  notifyMode: "input",
                  notifyCategory: "fuel",
                  unit: "%"
                }), null);
                return _el$55;
              })()];
            })(), null);
            return _el$30;
          })(), memo(() => memo(() => !!(hasEngines() && currentFuel() < 20))() && (() => {
            var _el$57 = _tmpl$12$3(), _el$58 = _el$57.firstChild, _el$59 = _el$58.firstChild;
            insert(_el$58, createComponent(Warning, {
              "class": "w-5 h-5 mr-2",
              fill: "currentColor"
            }), _el$59);
            return _el$57;
          })())];
        })());
        return _el$;
      })()];
      resolve(response);
    } catch (e) {
      reject(e);
    }
  });
};
delegateEvents(["click"]);
const log$k = Logger.create("FuelModule");
class FuelModule {
  constructor() {
    __publicField(this, "id", "fuel");
    __publicField(this, "name", "Fuel Management");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Dynamic fuel consumption, realistic analog fuel gauge and refueling operations");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
    __publicField(this, "unbindListeners", []);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(core2) {
    this.core = core2;
    await FuelEngine.initialize();
    log$k.info("FuelModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    await FuelEngine.activate();
    this.unbindListeners.push(
      this.core.eventBus.on("flight:tick", (tick) => {
        if (!this._isEnabled) return;
        FuelEngine.tickUpdate(tick.deltaTime);
      }),
      this.core.eventBus.on("aircraft:changed", () => {
        if (!this._isEnabled) return;
        FuelEngine.checkAircraftChange();
      })
    );
    log$k.info("FuelModule enabled");
  }
  async disable() {
    if (!this._isEnabled) return;
    this._isEnabled = false;
    FuelEngine.deactivate();
    for (const unbind of this.unbindListeners) {
      unbind();
    }
    this.unbindListeners = [];
    log$k.info("FuelModule disabled");
  }
  getTabDefinition() {
    return {
      id: "fuel",
      title: "Fuel Management",
      icon: LocalGasStation,
      order: 30,
      className: "bg-gray-800 dark:bg-black/70",
      render: async () => {
        return await renderFuelTab();
      }
    };
  }
  getSettingsDefinition() {
    return {
      id: "fuel",
      label: "Fuel Management System",
      description: "Advanced fuel consumption and analog fuel gauge instrument"
    };
  }
}
const fuelModule = new FuelModule();
const userOptions = {
  anchor: [15, 15],
  className: "geofs-map-icon",
  size: [30, 30]
};
const selfOptions = {
  anchor: [20, 20],
  className: "geofs-myself-icon",
  size: [40, 40]
};
const options = { user: userOptions, self: selfOptions };
var _tmpl$$t = /* @__PURE__ */ template(`<svg><filter id=outline-filter-0 color-interpolation-filters=sRGB x=-50% y=-50% width=200% height=200%><title>Outline</title><feMorphology in=SourceAlpha result=dilated radius=1 operator=dilate x=0></feMorphology><feFlood result=flood style=flood-opacity:0.39;></feFlood><feComposite in=flood in2=dilated operator=in result=outline x=0 y=0></feComposite><feMerge result=merge-0><feMergeNode in=outline></feMergeNode><feMergeNode in=SourceGraphic></svg>`, false, true, false);
const defs = {
  outline: _tmpl$$t()
};
class Marker {
  constructor(props) {
    __publicField(this, "props");
    __publicField(this, "plane");
    this.clear();
    this.props = props;
  }
  hasChildren() {
    return this.props.children.length > 0;
  }
  render(options2) {
    if (!this.hasChildren()) throw new Error("Marker must have children");
    const { width, height, viewBox, defs: defs2, children: children2 } = this.props;
    this.plane = this.template("svg", {
      width: options2.width ?? width,
      height: options2.height ?? height,
      viewBox: viewBox ?? `0 0 ${options2.width ?? width} ${options2.height ?? height}`
    });
    const fragment = document.createDocumentFragment();
    if (defs2) {
      fragment.appendChild(this.template("defs"));
      for (const def2 of defs2) {
        fragment.firstChild.appendChild(def2);
      }
    }
    for (const { tagName, attributes } of children2) {
      let _attributes = Array.from(attributes).reduce(
        (acc, attr) => ({ ...acc, [attr.name]: attr.value }),
        {}
      );
      let _child = this.template(tagName, _attributes);
      if (_attributes.filters) {
        _child.style.filter = `url(${this.defs(_attributes.filters)})`;
      }
      if (Object.keys(options2.children).includes(_attributes.name)) {
        Object.entries(options2.children[_attributes.name]).forEach(
          ([key, value]) => {
            _child.setAttributeNS(null, key, value);
          }
        );
      }
      fragment.appendChild(_child);
    }
    this.plane.appendChild(fragment);
    return this;
  }
  template(elementType, attributes = {}) {
    const element = document.createElementNS(
      "http://www.w3.org/2000/svg",
      elementType
    );
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttributeNS(null, key, value);
    });
    return element;
  }
  defs(indexes) {
    return [
      this.props.defs.filter((index) => indexes.includes(index.toString())).map((def2) => `#${def2.id}`)
    ].join(",");
  }
  clear() {
    this.plane = null;
  }
  toBase64() {
    return `data:image/svg+xml;base64,${btoa(
      new XMLSerializer().serializeToString(this.plane)
    )}`;
  }
}
var _tmpl$$s = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers"d="M 5.101 15.347 C 2.964 16.627 1.651 20.48 4.784 22.347 L 18.428 22.427 L 18.34 27.221 L 14.479 29.308 L 14.454 32.061 L 15.93 33.312 L 24.341 33.439 L 25.637 32.184 L 25.606 29.62 L 21.474 27.133 L 21.513 22.427 L 35.197 22.387 C 38.144 20.244 36.826 17.341 35.356 15.585 L 22.554 15.521 L 23.117 12.941 L 21.93 11.38 L 19.954 10.848 L 18.043 11.497 L 16.884 12.976 L 17.333 15.443 L 5.101 15.347"></svg>`, false, true, false);
const def = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$s();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$r = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 7.462 27.371 L 7.079 28.003 L 7.04 28.816 L 8.516 28.759 L 8.562 28.151 L 17.252 28.185 L 17.146 30.781 L 13.182 34.386 L 13.098 36.219 L 13.519 36.754 L 17.208 36.717 L 18.096 36.428 L 18.176 33.765 L 18.56 35.681 L 19.085 37.248 L 19.707 37.266 L 20 38.6 L 20.299 37.281 L 20.83 37.224 L 21.42 35.624 L 21.69 33.696 L 21.877 36.45 L 22.749 36.722 L 26.521 36.658 L 26.981 35.989 L 26.822 34.255 L 22.927 30.89 L 22.966 28.044 L 31.426 28.065 L 31.576 28.775 L 32.862 28.687 L 32.869 27.938 L 32.413 27.582 L 32.243 21.254 L 31.474 25.144 L 23.77 18.686 L 22.474 14.206 L 21.604 8.572 L 21.17 4.509 L 19.945 1.396 L 18.829 4.558 L 18.389 8.531 L 17.389 14.241 L 16.334 18.726 L 8.577 24.995 L 7.694 21.259 L 7.424 27.369"></svg>`, false, true, false);
const fighter = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$r();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$q = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers"d="M 19.745 4.207 C 19.819 3.899 20.298 2.806 20.654 4.205 C 20.921 5.256 21.28 7.204 21.28 7.247 C 21.28 7.317 24.835 10.529 25.08 10.757 C 25.323 10.99 25.029 11.865 24.871 11.805 L 21.911 11.006 C 21.503 11.12 23.396 18.508 23.573 18.733 C 23.759 19.18 32.785 28.852 32.57 28.708 C 32.784 29.296 32.515 31.546 32.435 31.33 C 32.419 31.437 24.948 32.67 24.143 32.52 C 23.45 32.313 21.734 32.018 21.734 32.095 L 20.199 35.862 L 18.579 32.108 C 18.484 32.021 16.159 32.567 15.963 32.596 C 15.771 32.626 7.871 31.262 7.926 31.295 C 7.76 31.368 7.538 28.83 7.718 28.747 L 16.511 19.141 C 16.888 18.946 18.961 11.135 18.225 11.043 L 15.319 11.771 C 15.064 11.771 15.195 10.47 15.446 10.47 L 19.041 7.227 L 19.745 4.207 Z"></svg>`, false, true, false);
const fighterJet = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$q();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$p = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers"d="M 19.379 15.812 C 19.444 14.978 20.585 14.995 20.644 15.869 L 20.761 18.971 C 21.713 18.887 35.793 19.418 35.913 19.479 C 36.8 19.932 36.096 20.578 35.889 20.577 C 35.888 20.577 20.713 21.155 20.713 21.155 L 20.47 27.107 C 21.332 27.712 22.318 28.887 21.939 28.85 L 18.043 28.842 C 17.652 28.875 18.651 27.784 19.522 27.112 L 19.162 21.152 L 3.91 20.643 C 3.479 20.6 2.919 19.876 3.875 19.484 C 3.875 19.484 18.355 18.958 19.162 19.021 L 19.379 15.812 Z"></svg>`, false, true, false);
const glider = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$p();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$o = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers"d="M 17.826 17.655 L 18.29 13.267 C 18.394 11.302 21.829 11.302 21.725 13.267 L 22.214 17.656 L 36.888 17.967 C 37.101 17.957 36.977 21.653 36.888 21.621 C 36.801 21.59 22.292 22.471 22.292 22.471 C 21.955 22.463 21.278 30.615 21.633 30.606 L 26.166 31.806 C 26.339 31.806 26.346 34.326 26.243 34.326 L 21.008 35.254 L 20.033 37 L 19.076 35.254 L 13.885 34.326 C 13.77 34.326 13.77 31.806 13.885 31.806 L 18.338 30.606 C 18.693 30.412 17.925 22.355 17.718 22.471 L 3.111 21.621 C 2.97 21.621 2.97 17.899 3.111 17.899 L 17.826 17.655 Z"></svg>`, false, true, false);
const singleEngine = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$o();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$n = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers"d="M 18.155 17.368 L 18.456 13.739 C 18.456 13.143 18.966 10.1 19.071 9.848 C 19.369 9.128 20.023 8.709 20.043 8.761 C 20.114 8.732 20.782 9.056 21.112 9.848 C 21.287 10.275 21.712 13.143 21.712 13.739 L 21.997 17.368 L 25.158 17.368 L 25.158 13.739 C 25.89 13.143 26.898 13.143 27.654 13.739 L 27.654 17.368 L 38.007 17.803 L 38.007 21.981 L 27.654 21.981 C 26.898 23.701 25.858 23.701 25.158 21.981 C 25.158 21.981 22.028 21.981 21.997 21.981 L 21.112 33.163 L 26.898 33.429 L 26.898 36.79 L 13.402 36.79 L 13.402 33.429 L 19.071 33.163 L 18.155 21.981 L 15.21 21.981 C 14.463 23.701 13.402 23.701 12.694 21.981 L 2.007 21.981 L 2.007 17.803 L 12.694 17.368 L 12.694 13.739 C 13.402 13.143 14.525 13.143 15.21 13.739 L 15.21 17.368 L 18.155 17.368 Z"></svg>`, false, true, false);
const twinPistonEngine = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$n();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$m = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 18.285 17.094 L 7.606 19.124 C 7.458 19.101 6.512 22.72 6.591 22.734 L 16.329 22.745 L 16.713 28.721 L 18.329 28.721 L 19.154 26.824 L 19.154 30.819 L 17.715 32.479 L 17.715 35.51 L 15.777 36.742 L 15.581 38.299 L 20.034 37.312 L 24.645 38.299 L 24.406 36.742 L 22.393 35.51 L 22.393 32.479 L 20.997 30.776 L 20.997 26.824 L 21.794 28.721 L 23.379 28.721 L 23.748 22.745 L 33.575 22.745 C 33.698 22.713 32.732 19.024 32.61 19.056 L 21.794 17.12 L 21.741 4.909 C 21.537 3.741 21.594 3.461 20.997 2.507 C 20.734 2.088 20.505 1.829 20.031 1.7 C 19.591 1.847 19.399 2.045 19.154 2.507 C 18.692 3.377 18.6 3.594 18.329 4.895 L 18.285 17.094 Z"></svg>`, false, true, false);
const privateJet = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$m();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$l = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 21.699 17.936 L 21.699 7.409 C 21.719 6.981 21.408 6.24 20.924 5.756 C 20.406 5.237 19.986 5.248 19.986 5.248 C 19.986 5.248 19.614 5.276 19.134 5.756 C 18.674 6.217 18.334 7.007 18.334 7.409 L 18.334 17.936 L 18.334 18.315 L 15.338 18.315 L 15.338 15.644 C 14.884 14.551 13.978 14.551 13.546 15.644 L 13.546 18.315 L 1.918 19.041 C 1.727 18.968 1.727 21.517 1.918 21.589 L 13.546 22.256 C 14.193 23.82 14.692 23.821 15.338 22.256 L 18.334 22.256 C 18.334 22.256 19.114 36.07 19.134 36.116 L 13.546 36.854 L 13.546 39.487 L 26.655 39.487 L 26.655 36.91 L 20.924 36.145 L 21.699 22.256 L 24.47 22.256 C 25.11 23.803 25.667 23.808 26.31 22.256 L 37.649 21.589 C 37.856 21.552 37.773 19.017 37.649 19.041 L 26.31 18.315 L 26.31 15.644 C 25.894 14.551 24.936 14.551 24.511 15.644 L 24.511 18.315 L 21.699 18.315 L 21.699 17.936 Z"></svg>`, false, true, false);
const twinTurboprop = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$l();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$k = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 17.854 4.596 C 17.854 4.596 18.928 1.371 20.004 1.371 C 21.079 1.371 22.153 4.596 22.153 4.596 L 22.153 14.273 L 24.304 15.347 L 24.304 13.197 C 25.38 12.768 25.38 12.758 26.454 13.197 L 26.454 16.423 L 37.205 21.799 C 37.59 21.799 37.613 23.948 37.205 23.948 L 26.454 20.723 C 24.304 20.442 22.153 20.723 22.153 20.723 C 22.153 20.723 21.76 34.735 21.079 34.699 L 26.454 37.29 C 26.745 37.924 26.454 39 26.454 39 C 26.454 39 20.004 37.561 20.004 37.561 C 20.004 37.561 13.553 39 13.553 39 C 13.553 39 13.277 37.924 13.553 37.315 C 13.562 37.297 18.928 34.699 18.928 34.699 C 18.283 34.699 17.854 20.723 17.854 20.723 C 17.854 20.723 15.703 20.428 13.553 20.723 L 2.802 23.948 C 2.4 23.948 2.406 21.799 2.802 21.799 L 13.553 16.371 L 13.553 13.197 C 14.628 12.788 14.628 12.752 15.703 13.197 L 15.703 15.347 L 17.854 14.273 L 17.854 4.596 Z"></svg>`, false, true, false);
const twinjetNarrowBody = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$k();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$j = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 17.919 4.912 C 17.919 4.912 18.88 0.75 20 0.75 C 21.119 0.75 22.081 4.912 22.081 4.912 L 22.369 13.238 L 25.203 15.318 L 25.203 13.238 C 26.323 12.79 26.167 12.78 27.284 13.238 L 27.284 16.358 L 37.69 21.561 C 38.091 21.561 38.115 23.643 37.69 23.643 L 25.203 20.52 C 23.121 20.107 22.081 20.52 22.081 20.52 C 22.081 20.52 22.081 31.967 21.04 34.049 L 26.244 37.169 C 27.284 37.919 27.008 39.251 27.008 39.251 L 20 37.169 L 13.001 39.251 C 13.001 39.251 12.716 37.917 13.757 37.169 C 13.765 37.151 18.96 34.049 18.96 34.049 C 17.919 31.967 17.919 20.52 17.919 20.52 C 17.919 20.52 16.879 20.093 14.798 20.52 L 2.311 23.643 C 1.893 23.643 1.899 21.561 2.311 21.561 L 12.716 16.358 L 12.716 13.238 C 13.834 12.811 13.679 12.773 14.798 13.238 L 14.798 15.318 L 17.631 13.238 L 17.919 4.912 Z"></svg>`, false, true, false);
const twinjetNarrowBody2 = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$j();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$i = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 18.5 15.064 L 18.61 2.931 C 18.573 2.931 18.716 2.43 18.904 1.977 C 18.904 1.977 19.485 0.905 20 0.905 C 20.542 0.905 21.121 1.977 21.121 1.977 C 21.313 2.44 21.466 2.941 21.466 2.941 L 21.466 15.117 L 34.454 20 L 34.454 21.003 L 21.466 21.003 L 21.466 23.205 C 21.499 23.041 23.437 23.041 23.404 23.205 L 23.124 28.571 L 21.466 28.571 L 20.717 33.893 L 25.435 37.187 C 25.495 37.187 25.494 38.688 25.435 38.688 L 20 37.187 L 14.487 38.688 C 14.429 38.688 14.429 37.187 14.487 37.187 L 19.301 33.893 L 18.585 28.571 L 16.795 28.571 L 16.5 23.205 C 16.5 23.073 18.585 23.073 18.585 23.205 L 18.585 21.003 L 5.963 21.003 L 5.963 20 L 18.5 15.064 Z"></svg>`, false, true, false);
const rearMountedTwinJet = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$i();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$h = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 4 C 20.36 4 21 5 21 5 C 21 5 22 6.5 22 8 L 22 15.5 L 24 16 L 24 14 C 24 13.5 25.49 13.5 25.49 14 L 25.49 16.5 L 27 17 L 27 15 C 27 14.5 28.5 14.5 28.5 15 L 28.5 17.5 L 36 20 C 36.268 20 36.268 22 36 22 L 22 20.5 L 22 26 C 22 26 22 29 21 34 L 27 37 L 27 39 L 20 37.5 L 13 39 L 13 37 L 19 34 C 18 29 18 26 18 26 L 18 20.5 L 4 22 C 3.81 22 3.82 20 4 20 L 11.503 17.5 L 11.503 15 C 11.503 14.5 13 14.5 13 15 L 13 17 L 14.447 16.5 L 14.447 14 C 14.447 13.5 16 13.5 16 14 L 16 16 L 18 15.5 L 18 8 C 18 6.5 19 5 19 5 C 19 5 19.644 4 20 4 Z"></svg>`, false, true, false);
const wideBody4Engine = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$h();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$g = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 2 C 21.5 2 23 6 23 10 L 23 15 L 25 15.8 L 25 13 L 28 13 L 28 17 L 38 21 L 38 24 L 23 19 L 23 32 L 30 36 L 30 38 L 20 36 L 10 38 L 10 36 L 17 32 L 17 19 L 2 24 L 2 21 L 12 17 L 12 13 L 15 13 L 15 15.8 L 17 15 L 17 10 C 17 6 18.5 2 20 2 Z"></svg>`, false, true, false);
const twinjetWideBody = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$g();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$f = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 17.854 4.596 C 17.854 4.596 18.928 1.371 20.004 1.371 C 21.079 1.371 22.153 4.596 22.153 4.596 L 22.153 14.273 L 24.304 15.347 L 24.304 13.197 C 25.38 12.768 25.38 12.758 26.454 13.197 L 26.454 16.423 L 29 17.7 L 29 15.5 C 30.075 15.1 30.075 15.1 31.15 15.5 L 31.15 18.8 L 37.205 21.799 C 37.59 21.799 37.613 23.948 37.205 23.948 L 26.454 20.723 C 24.304 20.442 22.153 20.723 22.153 20.723 C 22.153 20.723 21.76 34.735 21.079 34.699 L 26.454 37.29 C 26.745 37.924 26.454 39 26.454 39 C 26.454 39 20.004 37.561 20.004 37.561 C 20.004 37.561 13.553 39 13.553 39 C 13.553 39 13.277 37.924 13.553 37.315 C 13.562 37.297 18.928 34.699 18.928 34.699 C 18.283 34.699 17.854 20.723 17.854 20.723 C 17.854 20.723 15.703 20.428 13.553 20.723 L 2.802 23.948 C 2.4 23.948 2.406 21.799 2.802 21.799 L 8.85 18.8 L 8.85 15.5 C 9.925 15.1 9.925 15.1 11 15.5 L 11 17.7 L 13.553 16.371 L 13.553 13.197 C 14.628 12.788 14.628 12.752 15.703 13.197 L 15.703 15.347 L 17.854 14.273 L 17.854 4.596 Z"></svg>`, false, true, false);
const narrowBody4Engine = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$f();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$e = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 2 C 21 2 22 5 22 8 L 22 14 L 36 19 L 36 22 L 22 18 L 22 32 L 28 35 L 28 37 L 20 35.5 L 12 37 L 12 35 L 18 32 L 18 18 L 4 22 L 4 19 L 18 14 L 18 8 C 18 5 19 2 20 2 Z M 20 16 C 21 16 22 17 22 18 C 22 19 21 20 20 20 C 19 20 18 19 18 18 C 18 17 19 16 20 16 Z"></svg>`, false, true, false);
const trijet = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$e();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$d = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 2 C 20.8 2 21.8 5 21.8 8 L 21.8 15 L 36 22 L 36 24 L 21.8 19 L 21.8 25 L 24.5 25 L 24.5 31 L 21.8 30 L 21.8 33 L 27 36 L 27 38 L 20 37 L 13 38 L 13 36 L 18.2 33 L 18.2 30 L 15.5 31 L 15.5 25 L 18.2 25 L 18.2 19 L 4 24 L 4 22 L 18.2 15 L 18.2 8 C 18.2 5 19.2 2 20 2 Z"></svg>`, false, true, false);
const regionalJet = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$d();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$c = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 3 C 20.8 3 21.5 6 21.5 9 L 21.5 14 L 23.5 14.5 L 23.5 12 L 26 12 L 26 15.5 L 38 20 L 38 23 L 21.5 18 L 21.5 31 L 29 35 L 29 37 L 20 35 L 11 37 L 11 35 L 18.5 31 L 18.5 18 L 2 23 L 2 20 L 14 15.5 L 14 12 L 16.5 12 L 16.5 14.5 L 18.5 14 L 18.5 9 C 18.5 6 19.2 3 20 3 Z"></svg>`, false, true, false);
const heavyCargo = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$c();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$b = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 4 C 20.8 4 21.5 6 21.5 8 L 21.5 15 L 35 19 L 35 21 L 21.5 18 L 21.5 23 L 23.5 23 L 23.5 28 L 21.5 28 L 21.5 30 L 26 32 L 26 34 L 20 32.5 L 14 34 L 14 32 L 18.5 30 L 18.5 28 L 16.5 28 L 16.5 23 L 18.5 23 L 18.5 18 L 5 21 L 5 19 L 18.5 15 L 18.5 8 C 18.5 6 19.2 4 20 4 Z"></svg>`, false, true, false);
const businessJet = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$b();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
var _tmpl$$a = /* @__PURE__ */ template(`<svg><path name=path-0 style="paint-order:fill markers;stroke-linecap:round;stroke-linejoin:round;"d="M 20 2 L 21.7 5 L 21.7 12 L 23.5 12 L 23.5 11 L 25 11 L 25 13.5 L 37 18 L 37 20.5 L 25 17 L 23.5 17.5 L 21.7 18 L 21.7 29 L 27 31.5 L 27 33.5 L 20 32 L 13 33.5 L 13 31.5 L 18.3 29 L 18.3 18 L 16.5 17.5 L 15 17 L 3 20.5 L 3 18 L 15 13.5 L 15 11 L 16.5 11 L 16.5 12 L 18.3 12 L 18.3 5 L 20 2 Z"></svg>`, false, true, false);
const turbopropCommuter = new Marker({
  width: 40,
  height: 40,
  viewBox: "0 0 40 40",
  defs: [defs.outline],
  children: [(() => {
    var _el$ = _tmpl$$a();
    setAttribute(_el$, "filters", [0]);
    return _el$;
  })()]
});
const icons = {
  default: def,
  fighter,
  fighterJet,
  glider,
  singleEngine,
  twinPistonEngine,
  privateJet,
  twinTurboprop,
  twinjetNarrowBody,
  twinjetNarrowBody2,
  rearMountedTwinJet,
  wideBody4Engine,
  twinjetWideBody,
  narrowBody4Engine,
  trijet,
  regionalJet,
  heavyCargo,
  businessJet,
  turbopropCommuter
};
const log$j = Logger.create("MarkerEngine");
const MARKER_STORAGE_KEYS = {
  selfColor: "marker_self_color",
  otherColor: "marker_other_color",
  strokeColor: "marker_stroke_color"
};
const DEFAULT_SETTINGS$1 = {
  selfColor: "#ffc107",
  otherColor: "#3155B1",
  strokeColor: "#ffffff"
};
const _MarkerEngine = class _MarkerEngine {
  static async loadSettings() {
    try {
      const selfColor = await Storage.get(MARKER_STORAGE_KEYS.selfColor);
      const otherColor = await Storage.get(MARKER_STORAGE_KEYS.otherColor);
      const strokeColor = await Storage.get(MARKER_STORAGE_KEYS.strokeColor);
      if (selfColor) this.settings.selfColor = selfColor;
      if (otherColor) this.settings.otherColor = otherColor;
      if (strokeColor) this.settings.strokeColor = strokeColor;
    } catch (error) {
      log$j.error("Failed to load marker settings:", error);
    }
  }
  static saveSettings() {
    try {
      Storage.write(MARKER_STORAGE_KEYS.selfColor, this.settings.selfColor);
      Storage.write(MARKER_STORAGE_KEYS.otherColor, this.settings.otherColor);
      Storage.write(MARKER_STORAGE_KEYS.strokeColor, this.settings.strokeColor);
    } catch (error) {
      log$j.error("Failed to save marker settings:", error);
    }
  }
  static setSelfColor(color) {
    this.settings.selfColor = color;
    this.saveSettings();
    if (this.markersEnabled) this.redefineMarkers();
  }
  static setOtherColor(color) {
    this.settings.otherColor = color;
    this.saveSettings();
    if (this.markersEnabled) this.redefineMarkers();
  }
  static setStrokeColor(color) {
    this.settings.strokeColor = color;
    this.saveSettings();
    if (this.markersEnabled) this.redefineMarkers();
  }
  static resetSettings() {
    this.settings = { ...DEFAULT_SETTINGS$1 };
    this.saveSettings();
    if (this.markersEnabled) this.redefineMarkers();
  }
  static getCustomSvgOptions() {
    return {
      user: {
        children: {
          "path-0": {
            fill: this.settings.otherColor,
            stroke: this.settings.strokeColor,
            strokeWidth: "0.25px"
          }
        }
      },
      self: {
        children: {
          "path-0": {
            fill: this.settings.selfColor,
            stroke: this.settings.strokeColor,
            strokeWidth: "0.5px"
          }
        }
      }
    };
  }
  static defineMarkers() {
    const customOptions = this.getCustomSvgOptions();
    const fa = unsafeWindow.flightAssistant;
    if (!fa.instance) fa.instance = {};
    if (!fa.instance.icons) fa.instance.icons = {};
    for (const a in groups) {
      if (icons[a]) {
        fa.instance.icons[a] = {
          url: icons[a].render(customOptions.user).toBase64(),
          ...options.user
        };
        this.addSelfMarker(a, customOptions);
      }
    }
    log$j.debug(`Defined ${Object.keys(groups).length} aircraft marker types`);
  }
  static redefineMarkers() {
    this.clearIconCache();
    const fa = unsafeWindow.flightAssistant;
    if (fa == null ? void 0 : fa.instance) fa.instance.icons = {};
    this.defineMarkers();
    this.refreshMarker();
    this.refreshAllPlayerMarkers();
  }
  static addSelfMarker(a, customOptions) {
    const opts = customOptions || this.getCustomSvgOptions();
    const fa = unsafeWindow.flightAssistant;
    fa.instance.icons[a + "-self"] = {
      url: icons[a].render(opts.self).toBase64(),
      ...options.self
    };
  }
  static getMarker(a, isSelf = false) {
    var _a, _b;
    const fa = unsafeWindow.flightAssistant;
    return (_b = (_a = fa == null ? void 0 : fa.instance) == null ? void 0 : _a.icons) == null ? void 0 : _b[isSelf ? a + "-self" : a];
  }
  static getGroup(aircraftId) {
    const id = String(aircraftId);
    for (const groupName in groups) {
      if (groups[groupName].includes(id)) {
        return groupName;
      }
    }
    return "default";
  }
  static refreshMarker() {
    var _a, _b, _c, _d, _e;
    if (!this.markersEnabled) return;
    const aircraft = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
    if (!(aircraft == null ? void 0 : aircraft.id)) {
      setTimeout(() => this.refreshMarker(), 1e3);
      return;
    }
    const group = this.getGroup(aircraft.id);
    const geofs = unsafeWindow.geofs;
    this.clearIconCache();
    if ((_c = geofs == null ? void 0 : geofs.map) == null ? void 0 : _c.planeMarker) {
      geofs.map.planeMarker.destroy();
    }
    const selfMarker = this.getMarker(group, true);
    if ((_e = (_d = geofs == null ? void 0 : geofs.api) == null ? void 0 : _d.map) == null ? void 0 : _e.marker) {
      geofs.map.planeMarker = new geofs.api.map.marker({
        zIndex: 1e3,
        icon: geofs.api.map.getIcon(group + "-self", selfMarker)
      });
      geofs.map.planeMarker.addToMap();
    }
  }
  static clearIconCache() {
    var _a, _b;
    const geofs = unsafeWindow.geofs;
    if ((_b = (_a = geofs == null ? void 0 : geofs.api) == null ? void 0 : _a.map) == null ? void 0 : _b.icons) {
      for (const key in geofs.api.map.icons) {
        if (key !== "blue" && key !== "yellow" && key !== "red" && key !== "green") {
          delete geofs.api.map.icons[key];
        }
      }
    }
  }
  static customAddPlayerMarker(userId, group, label) {
    var _a, _b;
    const geofs = unsafeWindow.geofs;
    const ui = unsafeWindow.ui;
    const multiplayer = unsafeWindow.multiplayer;
    if (!group && ((_b = (_a = multiplayer == null ? void 0 : multiplayer.users) == null ? void 0 : _a[userId]) == null ? void 0 : _b.aircraft)) {
      group = _MarkerEngine.getGroup(multiplayer.users[userId].aircraft.toString());
    }
    if (!group) group = "default";
    if (!ui.playerMarkers[userId]) {
      const marker = _MarkerEngine.getMarker(group);
      const markerOptions = {
        coords: [0, 0],
        icon: marker ? geofs.api.map.getIcon(group, marker) : geofs.api.map.getIcon("blue", geofs.map.icons.blue),
        label: label || "-"
      };
      ui.playerMarkers[userId] = new geofs.api.map.marker(markerOptions);
    }
    if (geofs.api.map._map && this.mapActive) {
      ui.playerMarkers[userId].addToMap();
    }
    return ui.playerMarkers[userId];
  }
  static refreshAllPlayerMarkers() {
    var _a, _b, _c;
    const geofs = unsafeWindow.geofs;
    const ui = unsafeWindow.ui;
    const multiplayer = unsafeWindow.multiplayer;
    if (!(ui == null ? void 0 : ui.playerMarkers) || !(multiplayer == null ? void 0 : multiplayer.users)) return;
    this.clearIconCache();
    const usersToRefresh = [];
    for (const markerId in ui.playerMarkers) {
      if (ui.playerMarkers[markerId] && multiplayer.users[markerId]) {
        try {
          const user = multiplayer.users[markerId];
          usersToRefresh.push({
            id: markerId,
            aircraft: ((_a = user.aircraft) == null ? void 0 : _a.toString()) || "default",
            label: ui.playerMarkers[markerId]._label || user.callsign || "-"
          });
          (_c = (_b = ui.playerMarkers[markerId]).destroy) == null ? void 0 : _c.call(_b);
          delete ui.playerMarkers[markerId];
        } catch {
        }
      }
    }
    for (const user of usersToRefresh) {
      const group = this.getGroup(user.aircraft);
      const marker = this.getMarker(group);
      if (marker) {
        const markerOptions = {
          coords: [0, 0],
          icon: geofs.api.map.getIcon(group, marker),
          label: user.label
        };
        ui.playerMarkers[user.id] = new geofs.api.map.marker(markerOptions);
        if (geofs.api.map._map && geofs.map.mapActive) {
          ui.playerMarkers[user.id].addToMap();
        }
      }
    }
  }
  static async enable() {
    var _a;
    if (this.markersEnabled) return;
    await this.loadSettings();
    const geofs = unsafeWindow.geofs;
    if (!this.originalAddPlayerMarker && ((_a = geofs == null ? void 0 : geofs.map) == null ? void 0 : _a.addPlayerMarker)) {
      this.originalAddPlayerMarker = geofs.map.addPlayerMarker.bind(geofs.map);
    }
    this.defineMarkers();
    if (geofs == null ? void 0 : geofs.map) {
      geofs.map.addPlayerMarker = this.customAddPlayerMarker.bind(geofs.map);
    }
    this.markersEnabled = true;
    log$j.info("MarkerEngine enabled");
    this.refreshAllPlayerMarkers();
    setTimeout(() => this.refreshMarker(), 500);
  }
  static disable() {
    var _a, _b, _c;
    if (!this.markersEnabled) return;
    const geofs = unsafeWindow.geofs;
    const ui = unsafeWindow.ui;
    if (this.originalAddPlayerMarker && (geofs == null ? void 0 : geofs.map)) {
      geofs.map.addPlayerMarker = this.originalAddPlayerMarker;
    }
    if (ui == null ? void 0 : ui.playerMarkers) {
      for (const markerId in ui.playerMarkers) {
        if (ui.playerMarkers[markerId]) {
          try {
            (_b = (_a = ui.playerMarkers[markerId]).destroy) == null ? void 0 : _b.call(_a);
          } catch {
          }
        }
      }
      for (const key in ui.playerMarkers) {
        delete ui.playerMarkers[key];
      }
    }
    if ((_c = geofs == null ? void 0 : geofs.map) == null ? void 0 : _c.planeMarker) {
      try {
        geofs.map.planeMarker.destroy();
      } catch {
      }
      geofs.map.planeMarker = new geofs.api.map.marker({
        zIndex: 1e3,
        icon: geofs.api.map.getIcon("yellow", geofs.map.icons.yellow)
      });
      geofs.map.planeMarker.addToMap();
    }
    this.markersEnabled = false;
    log$j.info("MarkerEngine disabled");
  }
};
__publicField(_MarkerEngine, "markersEnabled", false);
__publicField(_MarkerEngine, "originalAddPlayerMarker", null);
__publicField(_MarkerEngine, "settings", { ...DEFAULT_SETTINGS$1 });
let MarkerEngine = _MarkerEngine;
const log$i = Logger.create("MarkersModule");
class MarkersModule {
  constructor() {
    __publicField(this, "id", "markers");
    __publicField(this, "name", "Aircraft Markers");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Custom SVG 2D aircraft silhouettes on GeoFS map and multiplayer traffic");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(_core) {
    log$i.info("MarkersModule initialized.");
  }
  async enable() {
    if (this._isEnabled) return;
    this._isEnabled = true;
    await MarkerEngine.enable();
    log$i.info("MarkersModule enabled");
  }
  async disable() {
    if (!this._isEnabled) return;
    this._isEnabled = false;
    MarkerEngine.disable();
    log$i.info("MarkersModule disabled");
  }
  getSettingsDefinition() {
    return {
      id: "markers",
      label: "Aircraft Markers",
      description: "Custom SVG markers representing aircraft types on the map"
    };
  }
}
const markersModule = new MarkersModule();
const log$h = Logger.create("AirportDatabase");
function calculateDistanceNm(lat1, lon1, lat2, lon2) {
  const R = 3440.065;
  const toRad = (deg) => deg * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}
const calculateGreatCircleNm = calculateDistanceNm;
function calculateBearingDeg(lat1, lon1, lat2, lon2) {
  const toRad = (d) => d * Math.PI / 180;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
}
function formatBearingWithCompass(bearing) {
  const cardinals = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "N"];
  const compassIndex = Math.round(bearing / 45) % 8;
  return `${bearing.toString().padStart(3, "0")}° (${cardinals[compassIndex]})`;
}
function formatAirportDisplay(ap) {
  const icao = ap.icao || "AIRPORT";
  const name = ap.name && ap.name !== icao ? ap.name : "";
  const locationParts = [ap.city, ap.country].filter(Boolean);
  const locationStr = locationParts.join(", ");
  const mainTitle = name ? `${icao} - ${name}` : icao;
  let subDetail = locationStr;
  if (ap.elevationFt !== void 0 && ap.elevationFt !== 0) {
    subDetail = subDetail ? `${subDetail} • Elev: ${Math.round(ap.elevationFt)} ft` : `Elev: ${Math.round(ap.elevationFt)} ft`;
  }
  if (ap.runwayHeading) {
    subDetail = subDetail ? `${subDetail} • ${ap.runwayHeading}` : ap.runwayHeading;
  }
  if (ap.lengthFeet) {
    subDetail = subDetail ? `${subDetail} • Rwy: ${ap.lengthFeet.toLocaleString()} ft` : `Rwy: ${ap.lengthFeet.toLocaleString()} ft`;
  }
  return { mainTitle, subDetail: subDetail || "Runway Airfield" };
}
function getGeoFSRunways() {
  var _a, _b, _c, _d;
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  if (!geofs) return [];
  const results = [];
  const seenIcaos = /* @__PURE__ */ new Set();
  const processRunwayObj = (rw) => {
    if (!rw) return;
    const loc = rw.threshold || rw.location || rw.lla || (Array.isArray(rw) ? rw : null);
    if (!loc || !Array.isArray(loc) || loc.length < 2) return;
    const lat = Number(loc[0]);
    const lon = Number(loc[1]);
    if (isNaN(lat) || isNaN(lon) || lat === 0 && lon === 0) return;
    const icao = String(rw.icao || rw.id || rw.name || "").toUpperCase().trim();
    const key = icao || `${lat.toFixed(3)},${lon.toFixed(3)}`;
    if (seenIcaos.has(key)) return;
    seenIcaos.add(key);
    const elevationFt = Number(rw.elevation || (loc.length > 2 ? loc[2] : 0) || 0) * 3.28084;
    const name = rw.name && rw.name !== icao ? String(rw.name).trim() : rw.title;
    const city = rw.city || rw.locality || void 0;
    const country = rw.country || rw.c || void 0;
    const heading = typeof rw.heading === "number" ? Math.round(rw.heading) : void 0;
    const runwayHeading = heading !== void 0 ? `RWY ${heading.toString().padStart(3, "0")}°` : void 0;
    const lengthFeet = rw.lengthFeet !== void 0 ? Math.round(Number(rw.lengthFeet)) : rw.length ? Math.round(Number(rw.length) * 3.28084) : void 0;
    const widthFeet = rw.widthFeet !== void 0 ? Math.round(Number(rw.widthFeet)) : rw.width ? Math.round(Number(rw.width) * 3.28084) : void 0;
    results.push({
      icao: icao || "RWY",
      name,
      lat,
      lon,
      elevationFt: Math.round(elevationFt),
      heading,
      runwayHeading,
      lengthFeet,
      widthFeet,
      country,
      city
    });
  };
  if ((_b = geofs.runways) == null ? void 0 : _b.nearRunways) {
    const nr = geofs.runways.nearRunways;
    if (typeof nr === "object") {
      for (const k of Object.keys(nr)) processRunwayObj(nr[k]);
    }
  }
  if ((_c = geofs.runways) == null ? void 0 : _c.tempRunways) {
    const tr = geofs.runways.tempRunways;
    if (typeof tr === "object") {
      for (const k of Object.keys(tr)) processRunwayObj(tr[k]);
    }
  }
  if ((_d = geofs.runways) == null ? void 0 : _d.runways) {
    const rw = geofs.runways.runways;
    if (Array.isArray(rw)) {
      for (const r of rw) processRunwayObj(r);
    } else if (typeof rw === "object") {
      for (const k of Object.keys(rw)) processRunwayObj(rw[k]);
    }
  }
  if (Array.isArray(geofs.initialRunways)) {
    for (const r of geofs.initialRunways) {
      if (Array.isArray(r) && r.length >= 2) {
        processRunwayObj({
          icao: `RWY-${Math.abs(Math.round(r[0] * 10)) % 1e3}`,
          location: r,
          heading: r.length > 3 ? r[3] : void 0,
          elevation: r.length > 2 ? r[2] : 0
        });
      }
    }
  }
  if (geofs.majorRunwayGrid && typeof geofs.majorRunwayGrid === "object") {
    try {
      const grid = geofs.majorRunwayGrid;
      for (const lonKey of Object.keys(grid)) {
        const latCol = grid[lonKey];
        if (latCol && typeof latCol === "object") {
          for (const latKey of Object.keys(latCol)) {
            const arr = latCol[latKey];
            if (Array.isArray(arr)) {
              for (let i = 0; i < arr.length; i++) {
                const r = arr[i];
                if (Array.isArray(r) && r.length >= 6) {
                  processRunwayObj({
                    icao: r[0],
                    location: [r[4], r[5], 0],
                    heading: r[3],
                    lengthFeet: r[1],
                    widthFeet: r[2]
                  });
                }
              }
            }
          }
        }
      }
    } catch (e) {
      log$h.debug("Failed reading majorRunwayGrid:", e);
    }
  }
  return results;
}
function getNearGeoFSRunways(centerLat, centerLon, radiusNm) {
  var _a, _b;
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  if (!geofs) return [];
  const results = [];
  const seenIcaos = /* @__PURE__ */ new Set();
  const processRunwayObj = (rw) => {
    if (!rw) return;
    const loc = rw.threshold || rw.location || rw.lla || (Array.isArray(rw) ? rw : null);
    if (!loc || !Array.isArray(loc) || loc.length < 2) return;
    const lat = Number(loc[0]);
    const lon = Number(loc[1]);
    if (isNaN(lat) || isNaN(lon) || lat === 0 && lon === 0) return;
    const icao = String(rw.icao || rw.id || rw.name || "").toUpperCase().trim();
    const key = icao || `${lat.toFixed(3)},${lon.toFixed(3)}`;
    if (seenIcaos.has(key)) return;
    seenIcaos.add(key);
    const elevationFt = Number(rw.elevation || (loc.length > 2 ? loc[2] : 0) || 0) * 3.28084;
    const name = rw.name && rw.name !== icao ? String(rw.name).trim() : rw.title;
    const city = rw.city || rw.locality || void 0;
    const country = rw.country || rw.c || void 0;
    const heading = typeof rw.heading === "number" ? Math.round(rw.heading) : void 0;
    const runwayHeading = heading !== void 0 ? `RWY ${heading.toString().padStart(3, "0")}°` : void 0;
    const lengthFeet = rw.lengthFeet !== void 0 ? Math.round(Number(rw.lengthFeet)) : rw.length ? Math.round(Number(rw.length) * 3.28084) : void 0;
    const widthFeet = rw.widthFeet !== void 0 ? Math.round(Number(rw.widthFeet)) : rw.width ? Math.round(Number(rw.width) * 3.28084) : void 0;
    results.push({
      icao: icao || "RWY",
      name,
      lat,
      lon,
      elevationFt: Math.round(elevationFt),
      heading,
      runwayHeading,
      lengthFeet,
      widthFeet,
      country,
      city
    });
  };
  if ((_b = geofs.runways) == null ? void 0 : _b.nearRunways) {
    const nr = geofs.runways.nearRunways;
    if (typeof nr === "object") {
      for (const k of Object.keys(nr)) processRunwayObj(nr[k]);
    }
  }
  if (geofs.majorRunwayGrid && typeof geofs.majorRunwayGrid === "object") {
    const grid = geofs.majorRunwayGrid;
    const degRadius = Math.ceil(radiusNm / 60) + 1;
    const latInt = Math.floor(centerLat);
    const lonInt = Math.floor(centerLon);
    for (let dLon = -degRadius; dLon <= degRadius; dLon++) {
      const lonKey = lonInt + dLon;
      const latCol = grid[lonKey];
      if (!latCol || typeof latCol !== "object") continue;
      for (let dLat = -degRadius; dLat <= degRadius; dLat++) {
        const latKey = latInt + dLat;
        const cellRunways = latCol[latKey];
        if (!Array.isArray(cellRunways)) continue;
        for (let i = 0; i < cellRunways.length; i++) {
          const r = cellRunways[i];
          if (Array.isArray(r) && r.length >= 6) {
            processRunwayObj({
              icao: r[0],
              location: [r[4], r[5], 0],
              heading: r[3],
              lengthFeet: r[1],
              widthFeet: r[2]
            });
          }
        }
      }
    }
  }
  return results;
}
function isValidIcaoCode(code) {
  if (!code) return false;
  const clean = String(code).trim().toUpperCase();
  if (clean.length < 3 || clean.length > 5) return false;
  if (/^\d{1,2}[LRC]?$/.test(clean)) return false;
  if (clean.startsWith("RWY") || clean.startsWith("RUNWAY")) return false;
  if (!/[A-Z]/.test(clean)) return false;
  return true;
}
function findNearestAirport(lat, lon) {
  var _a, _b;
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  if (typeof ((_b = geofs == null ? void 0 : geofs.runways) == null ? void 0 : _b.getNearestRunway) === "function") {
    try {
      const nativeRw = geofs.runways.getNearestRunway([lat, lon, 0]);
      if (nativeRw) {
        const loc = nativeRw.threshold || nativeRw.location || nativeRw.lla || [lat, lon, 0];
        let icao = [nativeRw.icao, nativeRw.airport, nativeRw.airportIcao, nativeRw.id, nativeRw.name].map((c) => c ? String(c).trim().toUpperCase() : "").find((c) => isValidIcaoCode(c));
        const heading = typeof nativeRw.heading === "number" ? Math.round(nativeRw.heading) : void 0;
        const runwayHeading = heading !== void 0 ? `RWY ${heading.toString().padStart(3, "0")}°` : nativeRw.name || void 0;
        if (!icao) {
          const allRunways2 = getGeoFSRunways();
          let bestDist = Infinity;
          let bestIcao = "";
          for (const rw of allRunways2) {
            if (isValidIcaoCode(rw.icao)) {
              const d = calculateDistanceNm(loc[0], loc[1], rw.lat, rw.lon);
              if (d < bestDist && d <= 5) {
                bestDist = d;
                bestIcao = rw.icao;
              }
            }
          }
          icao = bestIcao || "ORIG";
        }
        return {
          icao: icao || "ORIG",
          name: nativeRw.name && nativeRw.name !== icao ? nativeRw.name : void 0,
          lat: loc[0],
          lon: loc[1],
          elevationFt: Math.round((nativeRw.elevation || loc[2] || 0) * 3.28084),
          heading,
          runwayHeading,
          lengthFeet: nativeRw.lengthFeet !== void 0 ? Math.round(Number(nativeRw.lengthFeet)) : nativeRw.length ? Math.round(Number(nativeRw.length) * 3.28084) : void 0,
          widthFeet: nativeRw.widthFeet !== void 0 ? Math.round(Number(nativeRw.widthFeet)) : nativeRw.width ? Math.round(Number(nativeRw.width) * 3.28084) : void 0,
          city: nativeRw.city || nativeRw.locality || void 0,
          country: nativeRw.country || nativeRw.c || void 0
        };
      }
    } catch (e) {
      log$h.debug("Native getNearestRunway lookup failed:", e);
    }
  }
  const allRunways = getGeoFSRunways();
  if (allRunways.length > 0) {
    let nearest = allRunways[0];
    let minDist = calculateDistanceNm(lat, lon, nearest.lat, nearest.lon);
    for (let i = 1; i < allRunways.length; i++) {
      const dist = calculateDistanceNm(lat, lon, allRunways[i].lat, allRunways[i].lon);
      if (dist < minDist) {
        minDist = dist;
        nearest = allRunways[i];
      }
    }
    return nearest;
  }
  return {
    icao: "ORIG",
    lat,
    lon,
    elevationFt: 0,
    heading: 270
  };
}
const log$g = Logger.create("RadarEngine");
const RADAR_STORAGE_KEYS = {
  range: "radar_range",
  showLabels: "radar_show_labels",
  sweepSpeed: "radar_sweep_speed",
  showDestination: "radar_show_destination",
  showAirports: "radar_show_airports",
  showTerrainMap: "radar_show_terrain_map",
  showTraffic: "radar_show_traffic",
  airborneTrafficOnly: "radar_airborne_only",
  blimpEffect: "radar_blimp_effect",
  blimpOpacity: "radar_blimp_opacity"
};
const STORAGE_KEYS = RADAR_STORAGE_KEYS;
const DEFAULT_SETTINGS = {
  range: 50,
  showLabels: true,
  sweepSpeed: 4,
  showDestination: true,
  showAirports: true,
  showTerrainMap: true,
  showTraffic: true,
  airborneTrafficOnly: false,
  blimpEffect: true,
  blimpOpacity: 0.9
};
const NM_TO_METERS = 1852;
const RADAR_INSTRUMENT_NAME = "efiRadar";
const mapTileCache = /* @__PURE__ */ new Map();
const processedTileCanvasCache = /* @__PURE__ */ new Map();
const _RadarEngine = class _RadarEngine {
  static getInstrumentDefinition() {
    return {
      name: RADAR_INSTRUMENT_NAME,
      container: ".geofs-instruments-container",
      stackX: true,
      compositors: "css",
      visibility: true,
      animations: [{ value: "view", type: "show", notEq: "cockpit" }],
      overlay: {
        url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3C/svg%3E",
        anchor: { x: 100, y: 100 },
        position: { x: 100, y: 100 },
        rescale: true,
        rescalePosition: true,
        size: { x: 200, y: 200 },
        class: "efi-radar-background geofs-instrument-background",
        overlays: [
          {
            class: "efi-radar-screen",
            anchor: { x: 100, y: 100 },
            size: { x: 200, y: 200 },
            position: { x: 0, y: 0 }
          }
        ]
      },
      onInit: () => _RadarEngine.createRadarElements(),
      onDestroy: () => _RadarEngine.stopUpdating()
    };
  }
  static getStyles() {
    return `
      .efi-radar-screen {
        position: absolute;
        box-sizing: border-box;
        width: 200px;
        height: 200px;
        background: #020904;
        border-radius: 50%;
        box-shadow: inset 0 0 0 3px #132a18, inset 0 0 40px rgba(0, 255, 100, 0.08), inset 0 0 10px rgba(0, 255, 100, 0.15), 0 0 15px rgba(0, 0, 0, 0.7);
        overflow: hidden;
      }

      /* Pure Monochromatic Land/Sea Map Canvas Layer */
      .efi-radar-map-canvas {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 1;
        opacity: 0.92;
      }

      .efi-radar-grid {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        transform-origin: center center;
        transition: transform 0.08s linear;
        pointer-events: none;
        z-index: 3;
      }
      .efi-radar-ring {
        position: absolute;
        border: 1px solid rgba(0, 255, 120, 0.22);
        border-radius: 50%;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }
      .efi-radar-ring-1 { width: 28.33%; height: 28.33%; }
      .efi-radar-ring-2 { width: 56.67%; height: 56.67%; }
      .efi-radar-ring-3 { width: 85%; height: 85%; }
      .efi-radar-crosshair-h, .efi-radar-crosshair-v {
        position: absolute;
        background: rgba(0, 255, 120, 0.16);
      }
      .efi-radar-crosshair-h { width: 100%; height: 1px; top: 50%; left: 0; }
      .efi-radar-crosshair-v { width: 1px; height: 100%; top: 0; left: 50%; }
      .efi-radar-cardinal {
        position: absolute;
        color: rgba(0, 255, 120, 0.9);
        font-size: 9px;
        font-weight: bold;
        font-family: Arial, sans-serif;
      }
      .efi-radar-n { top: 3px; left: 50%; transform: translateX(-50%); }
      .efi-radar-s { bottom: 3px; left: 50%; transform: translateX(-50%) rotate(180deg); }
      .efi-radar-e { right: 3px; top: 50%; transform: translateY(-50%) rotate(90deg); }
      .efi-radar-w { left: 3px; top: 50%; transform: translateY(-50%) rotate(-90deg); }

      /* SVG Vector Navigation Layer (Autopilot & Career lines) */
      .efi-radar-svg-layer {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 4;
      }

      .efi-radar-sweep-trail {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        border-radius: 50%;
        transform-origin: center center;
        background: conic-gradient(
          from 90deg at 50% 50%,
          transparent 0deg,
          transparent 270deg,
          rgba(0, 255, 120, 0.02) 290deg,
          rgba(0, 255, 120, 0.12) 330deg,
          rgba(0, 255, 120, 0.38) 360deg
        );
        pointer-events: none;
        z-index: 5;
      }
      .efi-radar-sweep-line {
        position: absolute;
        width: 50%;
        height: 2px;
        top: 50%;
        left: 50%;
        transform-origin: left center;
        background: linear-gradient(90deg, rgba(0, 255, 120, 1) 0%, rgba(0, 255, 120, 0.3) 70%, transparent 100%);
        margin-top: -1px;
        pointer-events: none;
        z-index: 6;
      }
      .efi-radar-heading-indicator {
        position: absolute;
        top: 5px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-bottom: 8px solid rgba(0, 255, 120, 0.9);
        z-index: 8;
        pointer-events: none;
      }
      .efi-radar-center {
        position: absolute;
        width: 8px;
        height: 8px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: radial-gradient(circle, #00ff88 30%, rgba(0, 255, 136, 0.6) 100%);
        border-radius: 50%;
        z-index: 10;
        pointer-events: none;
      }

      .efi-radar-airports-layer {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 7;
      }
      .efi-radar-blips {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 8;
      }
      .efi-radar-overlay-labels {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 9;
      }

      /* Altitude Difference Color Coding */
      .efi-radar-blip {
        position: absolute;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        transition: opacity 0.05s linear;
        will-change: transform, opacity;
      }
      .efi-blip-level {
        background: #fbbf24;
        box-shadow: 0 0 7px #fbbf24;
      }
      .efi-blip-above {
        background: #00e5ff;
        box-shadow: 0 0 7px #00e5ff;
      }
      .efi-blip-below {
        background: #10b981;
        box-shadow: 0 0 6px #10b981;
      }

      .efi-radar-blip-label {
        position: absolute;
        top: 8px;
        left: 50%;
        font-size: 8px;
        font-family: monospace;
        font-weight: bold;
        white-space: nowrap;
        text-shadow: 0 0 3px #000000, 0 0 6px #000000;
        pointer-events: none;
      }
      .efi-label-level { color: #fbbf24; }
      .efi-label-above { color: #38bdf8; }
      .efi-label-below { color: #34d399; }

      .efi-radar-airport-blip {
        position: absolute;
        width: 6px;
        height: 6px;
        transform: translate(-50%, -50%);
        pointer-events: none;
      }
      .efi-radar-airport-icon {
        width: 6px;
        height: 6px;
        border: 1px solid #38bdf8;
        background: rgba(56, 189, 248, 0.4);
        border-radius: 1px;
        box-shadow: 0 0 4px #38bdf8;
      }
      .efi-radar-airport-label {
        position: absolute;
        top: 7px;
        left: 50%;
        transform: translateX(-50%);
        color: #38bdf8;
        font-size: 7.5px;
        font-family: monospace;
        font-weight: bold;
        white-space: nowrap;
        text-shadow: 0 0 3px #000000, 0 0 5px #000000;
      }

      .efi-radar-dest-tag {
        position: absolute;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        pointer-events: none;
      }
      .efi-radar-dest-circle {
        width: 18px;
        height: 18px;
        border: 1.5px dashed #00e5ff;
        background: rgba(0, 229, 255, 0.15);
        border-radius: 50%;
        box-shadow: 0 0 8px #00e5ff;
      }
      .efi-radar-dest-tag-text {
        margin-top: 2px;
        color: #00e5ff;
        font-size: 8px;
        font-weight: bold;
        font-family: monospace;
        text-shadow: 0 0 4px #000000;
        white-space: nowrap;
      }

      .efi-radar-lnav-tag {
        position: absolute;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        pointer-events: none;
      }
      .efi-radar-lnav-box {
        width: 8px;
        height: 8px;
        border: 1.5px solid #ec4899;
        background: rgba(236, 72, 153, 0.45);
        border-radius: 2px;
        box-shadow: 0 0 6px #ec4899;
      }
      .efi-radar-lnav-tag-text {
        margin-top: 2px;
        color: #f472b6;
        font-size: 8px;
        font-weight: bold;
        font-family: monospace;
        text-shadow: 0 0 4px #000000;
        white-space: nowrap;
      }
    `;
  }
  static async loadSettings() {
    try {
      const savedRange = await Storage.get(STORAGE_KEYS.range);
      const savedLabels = await Storage.get(STORAGE_KEYS.showLabels);
      const savedSpeed = await Storage.get(STORAGE_KEYS.sweepSpeed);
      const savedDest = await Storage.get(STORAGE_KEYS.showDestination);
      const savedAirports = await Storage.get(STORAGE_KEYS.showAirports);
      const savedTerrain = await Storage.get(STORAGE_KEYS.showTerrainMap);
      const savedTraffic = await Storage.get(STORAGE_KEYS.showTraffic);
      const savedAirborne = await Storage.get(STORAGE_KEYS.airborneTrafficOnly);
      const savedBlimp = await Storage.get(STORAGE_KEYS.blimpEffect);
      const savedOpacity = await Storage.get(STORAGE_KEYS.blimpOpacity);
      if (typeof savedRange === "number") this.settings.range = savedRange;
      if (typeof savedLabels === "boolean") this.settings.showLabels = savedLabels;
      if (typeof savedSpeed === "number") this.settings.sweepSpeed = savedSpeed;
      if (typeof savedDest === "boolean") this.settings.showDestination = savedDest;
      if (typeof savedAirports === "boolean") this.settings.showAirports = savedAirports;
      if (typeof savedTerrain === "boolean") this.settings.showTerrainMap = savedTerrain;
      if (typeof savedTraffic === "boolean") this.settings.showTraffic = savedTraffic;
      if (typeof savedAirborne === "boolean") this.settings.airborneTrafficOnly = savedAirborne;
      if (typeof savedBlimp === "boolean") this.settings.blimpEffect = savedBlimp;
      if (typeof savedOpacity === "number") this.settings.blimpOpacity = savedOpacity;
    } catch (e) {
      log$g.error("Failed to load radar settings:", e);
    }
  }
  static saveSettings() {
    try {
      Storage.write(STORAGE_KEYS.range, this.settings.range);
      Storage.write(STORAGE_KEYS.showLabels, this.settings.showLabels);
      Storage.write(STORAGE_KEYS.sweepSpeed, this.settings.sweepSpeed);
      Storage.write(STORAGE_KEYS.showDestination, this.settings.showDestination);
      Storage.write(STORAGE_KEYS.showAirports, this.settings.showAirports);
      Storage.write(STORAGE_KEYS.showTerrainMap, this.settings.showTerrainMap);
      Storage.write(STORAGE_KEYS.showTraffic, this.settings.showTraffic);
      Storage.write(STORAGE_KEYS.airborneTrafficOnly, this.settings.airborneTrafficOnly);
      Storage.write(STORAGE_KEYS.blimpEffect, this.settings.blimpEffect);
      Storage.write(STORAGE_KEYS.blimpOpacity, this.settings.blimpOpacity);
    } catch (e) {
      log$g.error("Failed to save radar settings:", e);
    }
  }
  static setRange(range) {
    this.settings.range = Math.max(5, Math.min(200, range));
    this.saveSettings();
  }
  static setSweepSpeed(speed) {
    this.settings.sweepSpeed = Math.max(1, Math.min(20, speed));
    this.saveSettings();
  }
  static setShowLabels(show) {
    this.settings.showLabels = show;
    this.saveSettings();
    if (!show) {
      for (const [, entry] of this.blipDOMMap) {
        entry.labelEl.style.display = "none";
      }
    }
  }
  static setShowDestination(show) {
    this.settings.showDestination = show;
    this.saveSettings();
    if (!show) {
      const svgLayer = document.querySelector(".efi-radar-svg-layer");
      if (svgLayer) svgLayer.innerHTML = "";
      const overlay = document.querySelector(".efi-radar-overlay-labels");
      if (overlay) overlay.innerHTML = "";
    }
  }
  static setShowAirports(show) {
    this.settings.showAirports = show;
    this.saveSettings();
    if (!show) {
      for (const [, el] of this.airportDOMMap) el.remove();
      this.airportDOMMap.clear();
    }
  }
  static setShowTerrainMap(show) {
    this.settings.showTerrainMap = show;
    this.saveSettings();
    if (!show) {
      const canvas = document.querySelector(".efi-radar-map-canvas");
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }
  static setShowTraffic(show) {
    this.settings.showTraffic = show;
    this.saveSettings();
    if (!show) {
      for (const [, entry] of this.blipDOMMap) entry.rootEl.remove();
      this.blipDOMMap.clear();
      this.targets.clear();
    }
  }
  static setAirborneTrafficOnly(airborneOnly) {
    this.settings.airborneTrafficOnly = airborneOnly;
    this.saveSettings();
  }
  static setBlimpEffect(enabled) {
    this.settings.blimpEffect = enabled;
    this.saveSettings();
  }
  static setBlimpOpacity(opacity) {
    this.settings.blimpOpacity = Math.max(0.1, Math.min(1, opacity));
    this.saveSettings();
  }
  static async activate() {
    if (this.isActive) return;
    this.isActive = true;
    await this.loadSettings();
    this.injectStyles();
    InstrumentManager.init();
    if (!InstrumentManager.isActive(RADAR_INSTRUMENT_NAME)) {
      InstrumentManager.registerDefinition(this.getInstrumentDefinition());
      InstrumentManager.activateInstrument(RADAR_INSTRUMENT_NAME);
    }
    this.startUpdating();
    log$g.info("RadarEngine activated");
  }
  static deactivate() {
    if (!this.isActive) return;
    this.isActive = false;
    this.stopUpdating();
    this.clearAllRadarDOM();
    InstrumentManager.deactivateInstrument(RADAR_INSTRUMENT_NAME);
    log$g.info("RadarEngine deactivated");
  }
  static clearAllRadarDOM() {
    for (const [, entry] of this.blipDOMMap) entry.rootEl.remove();
    this.blipDOMMap.clear();
    for (const [, el] of this.airportDOMMap) el.remove();
    this.airportDOMMap.clear();
    this.nearbyAirportsCache = [];
    this.lastAirportScanLla = null;
    this.lastAirportScanTime = 0;
    const svgLayer = document.querySelector(".efi-radar-svg-layer");
    if (svgLayer) svgLayer.innerHTML = "";
    const overlay = document.querySelector(".efi-radar-overlay-labels");
    if (overlay) overlay.innerHTML = "";
    const canvas = document.querySelector(".efi-radar-map-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  static startUpdating() {
    if (this.updateInterval) return;
    this.lastSweepTime = Date.now();
    this.updateTargetsDirect();
    this.updateInterval = window.setInterval(() => {
      this.updateAirports();
      this.renderNavigationVectors();
      this.renderPureLandSeaMap();
    }, 250);
    this.sweepInterval = window.setInterval(() => {
      this.updateTargetsDirect();
      this.renderFrame();
    }, 30);
  }
  static stopUpdating() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    if (this.sweepInterval) {
      clearInterval(this.sweepInterval);
      this.sweepInterval = null;
    }
  }
  static createRadarElements() {
    const screen = document.querySelector(".efi-radar-screen");
    if (!screen) {
      setTimeout(() => this.createRadarElements(), 200);
      return;
    }
    screen.innerHTML = `
      <canvas class="efi-radar-map-canvas" width="200" height="200"></canvas>
      <div class="efi-radar-grid">
        <div class="efi-radar-ring efi-radar-ring-1"></div>
        <div class="efi-radar-ring efi-radar-ring-2"></div>
        <div class="efi-radar-ring efi-radar-ring-3"></div>
        <div class="efi-radar-crosshair-h"></div>
        <div class="efi-radar-crosshair-v"></div>
        <span class="efi-radar-cardinal efi-radar-n">N</span>
        <span class="efi-radar-cardinal efi-radar-e">E</span>
        <span class="efi-radar-cardinal efi-radar-s">S</span>
        <span class="efi-radar-cardinal efi-radar-w">W</span>
      </div>
      <svg class="efi-radar-svg-layer" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"></svg>
      <div class="efi-radar-sweep-trail"></div>
      <div class="efi-radar-sweep-line"></div>
      <div class="efi-radar-airports-layer"></div>
      <div class="efi-radar-blips"></div>
      <div class="efi-radar-overlay-labels"></div>
      <div class="efi-radar-center"></div>
      <div class="efi-radar-heading-indicator"></div>
    `;
    log$g.info("Radar indicator successfully attached to GeoFS cockpit!");
  }
  /**
   * Pure Monochromatic Land vs Sea Shader:
   * Classifies water vs land without ANY red roads, text, or clutter!
   * Sea: Deep Night Black (#010704)
   * Land: Uniform Tactical Dark Green (#0a2916)
   */
  static processTileToPureLandSea(img, tileKey) {
    let processed = processedTileCanvasCache.get(tileKey);
    if (processed) return processed;
    const pCanvas = document.createElement("canvas");
    pCanvas.width = img.naturalWidth || 256;
    pCanvas.height = img.naturalHeight || 256;
    const pCtx = pCanvas.getContext("2d");
    if (!pCtx) return pCanvas;
    pCtx.drawImage(img, 0, 0);
    try {
      const imgData = pCtx.getImageData(0, 0, pCanvas.width, pCanvas.height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const isWater = b > r + 12 && b >= g - 8 && b > 140 || b > 180 && r < 190 && g > 180;
        if (isWater) {
          data[i] = 1;
          data[i + 1] = 7;
          data[i + 2] = 4;
          data[i + 3] = 240;
        } else {
          data[i] = 10;
          data[i + 1] = 42;
          data[i + 2] = 22;
          data[i + 3] = 240;
        }
      }
      pCtx.putImageData(imgData, 0, 0);
      processedTileCanvasCache.set(tileKey, pCanvas);
    } catch (e) {
      return pCanvas;
    }
    return pCanvas;
  }
  /**
   * Pure Land/Sea NM Bounded Map Renderer (Zero Red Lines, Zero Road Clutter)
   */
  static renderPureLandSeaMap() {
    var _a, _b, _c, _d;
    if (!this.settings.showTerrainMap) return;
    const canvas = document.querySelector(".efi-radar-map-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const geofs = unsafeWindow.geofs;
    const ownLla = (_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation;
    if (!ownLla) return;
    const [lat, lon] = ownLla;
    const heading = ((_d = (_c = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _c.values) == null ? void 0 : _d.heading) || 0;
    const rangeNm = this.settings.range;
    let zoom = 8;
    if (rangeNm <= 15) zoom = 10;
    else if (rangeNm <= 35) zoom = 9;
    else if (rangeNm <= 75) zoom = 8;
    else if (rangeNm <= 130) zoom = 7;
    else zoom = 6;
    const n = Math.pow(2, zoom);
    const radLat = lat * Math.PI / 180;
    const centerTileX = (lon + 180) / 360 * n;
    const centerTileY = (1 - Math.log(Math.tan(radLat) + 1 / Math.cos(radLat)) / Math.PI) / 2 * n;
    const tileXInt = Math.floor(centerTileX);
    const tileYInt = Math.floor(centerTileY);
    ctx.clearRect(0, 0, 200, 200);
    ctx.save();
    ctx.beginPath();
    ctx.arc(100, 100, 85, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#010704";
    ctx.fillRect(0, 0, 200, 200);
    ctx.translate(100, 100);
    ctx.rotate(-heading * Math.PI / 180);
    const metersPerPixel = 156543.03392 * Math.cos(radLat) / Math.pow(2, zoom);
    const pxPerMeter = 1 / metersPerPixel;
    const radarMetersRadius = rangeNm * NM_TO_METERS;
    const scaleFactor = 85 / radarMetersRadius * (1 / pxPerMeter);
    const tileSize = 256 * scaleFactor;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const tx = (tileXInt + dx + n) % n;
        const ty = tileYInt + dy;
        if (ty < 0 || ty >= n) continue;
        const tileKey = `pure_osm_${zoom}_${tx}_${ty}`;
        const url = `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`;
        let img = mapTileCache.get(tileKey);
        if (!img) {
          img = new Image();
          img.crossOrigin = "anonymous";
          img.src = url;
          img.onload = () => {
            _RadarEngine.renderPureLandSeaMap();
          };
          mapTileCache.set(tileKey, img);
        }
        if (img.complete && img.naturalWidth > 0) {
          const processedCanvas = this.processTileToPureLandSea(img, tileKey);
          const drawX = (tx - centerTileX) * 256 * scaleFactor;
          const drawY = (ty - centerTileY) * 256 * scaleFactor;
          ctx.drawImage(processedCanvas, drawX, drawY, tileSize, tileSize);
        }
      }
    }
    ctx.restore();
  }
  /**
   * 60 FPS Render Frame: Sweep Line Rotation & Instant Phosphor Flash
   */
  static renderFrame() {
    var _a, _b;
    const now = Date.now();
    const elapsed = Math.min((now - this.lastSweepTime) / 1e3, 0.1);
    const degreesPerSecond = 360 / this.settings.sweepSpeed;
    this.sweepAngle = (this.sweepAngle + elapsed * degreesPerSecond) % 360;
    this.lastSweepTime = now;
    const sweepLine = document.querySelector(".efi-radar-sweep-line");
    const sweepTrail = document.querySelector(".efi-radar-sweep-trail");
    if (sweepLine) sweepLine.style.transform = `rotate(${this.sweepAngle}deg)`;
    if (sweepTrail) sweepTrail.style.transform = `rotate(${this.sweepAngle}deg)`;
    const geofs = unsafeWindow.geofs;
    const heading = ((_b = (_a = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _a.values) == null ? void 0 : _b.heading) || 0;
    const grid = document.querySelector(".efi-radar-grid");
    if (grid) grid.style.transform = `rotate(${-heading}deg)`;
    const blipsContainer = document.querySelector(".efi-radar-blips");
    if (!blipsContainer) return;
    const rangeMeters = this.settings.range * NM_TO_METERS;
    const radius = 85;
    const activeTargetIds = /* @__PURE__ */ new Set();
    for (const [id, target] of this.targets) {
      activeTargetIds.add(id);
      const normalizedDist = target.distance / rangeMeters;
      if (normalizedDist > 1) {
        const existing = this.blipDOMMap.get(id);
        if (existing) {
          existing.rootEl.remove();
          this.blipDOMMap.delete(id);
        }
        continue;
      }
      const distPx = normalizedDist * radius;
      const relBearing = (target.bearing - heading + 360) % 360;
      const angleRad = (relBearing - 90) * (Math.PI / 180);
      const x = Math.cos(angleRad) * distPx;
      const y = Math.sin(angleRad) * distPx;
      let colorClass = "efi-blip-level";
      let labelColorClass = "efi-label-level";
      if (target.relativeAltitude > 300) {
        colorClass = "efi-blip-above";
        labelColorClass = "efi-label-above";
      } else if (target.relativeAltitude < -300) {
        colorClass = "efi-blip-below";
        labelColorClass = "efi-label-below";
      }
      let entry = this.blipDOMMap.get(id);
      if (!entry) {
        const rootEl = document.createElement("div");
        rootEl.id = `efi-blip-${id}`;
        rootEl.className = `efi-radar-blip ${colorClass}`;
        const labelEl = document.createElement("span");
        labelEl.className = `efi-radar-blip-label ${labelColorClass}`;
        labelEl.textContent = target.callsign;
        rootEl.appendChild(labelEl);
        blipsContainer.appendChild(rootEl);
        entry = { rootEl, labelEl, lastSweptTime: now };
        this.blipDOMMap.set(id, entry);
      }
      entry.rootEl.className = `efi-radar-blip ${colorClass}`;
      entry.labelEl.className = `efi-radar-blip-label ${labelColorClass}`;
      entry.labelEl.textContent = target.callsign;
      entry.rootEl.style.left = `calc(50% + ${(x * 0.5).toFixed(2)}%)`;
      entry.rootEl.style.top = `calc(50% + ${(y * 0.5).toFixed(2)}%)`;
      const targetOpacity = this.settings.blimpOpacity !== void 0 ? this.settings.blimpOpacity : 0.9;
      if (!this.settings.blimpEffect) {
        entry.rootEl.style.opacity = targetOpacity.toFixed(2);
        if (!this.settings.showLabels) {
          entry.labelEl.style.display = "none";
        } else {
          entry.labelEl.style.display = "block";
          entry.labelEl.style.opacity = Math.min(1, targetOpacity * 1.1).toFixed(2);
        }
      } else {
        const anglePastNeedle = (this.sweepAngle - relBearing + 360) % 360;
        if (anglePastNeedle < 12) {
          entry.lastSweptTime = now;
        }
        const timeSinceSweep = (now - entry.lastSweptTime) / 1e3;
        const decayDuration = this.settings.sweepSpeed * 0.95;
        const progress = Math.min(1, timeSinceSweep / decayDuration);
        const maxAlpha = targetOpacity;
        const minAlpha = maxAlpha * 0.15;
        const intensity = Math.max(minAlpha, maxAlpha - progress * (maxAlpha - minAlpha));
        entry.rootEl.style.opacity = intensity.toFixed(2);
        if (!this.settings.showLabels) {
          entry.labelEl.style.display = "none";
        } else {
          entry.labelEl.style.display = intensity > minAlpha * 1.8 ? "block" : "none";
          entry.labelEl.style.opacity = Math.min(1, intensity * 1.2).toFixed(2);
        }
      }
    }
    for (const [id, entry] of this.blipDOMMap) {
      if (!activeTargetIds.has(id)) {
        entry.rootEl.remove();
        this.blipDOMMap.delete(id);
      }
    }
  }
  /**
   * Ultra-optimized Nearby GeoFS Airports Radar Renderer:
   * Uses spatial 1x1 grid cell queries with a decoupled 3-second / 0.5 NM cache.
   * Eliminates the severe FPS drop caused by scanning the entire global runway database.
   */
  static updateAirports() {
    var _a, _b, _c, _d;
    const layer = document.querySelector(".efi-radar-airports-layer");
    if (!layer || !this.settings.showAirports) {
      if (layer && !this.settings.showAirports && this.airportDOMMap.size > 0) {
        layer.innerHTML = "";
        this.airportDOMMap.clear();
        this.nearbyAirportsCache = [];
        this.lastAirportScanLla = null;
      }
      return;
    }
    const geofs = unsafeWindow.geofs;
    const ownLla = (_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation;
    if (!ownLla) return;
    const now = Date.now();
    let shouldRescan = false;
    if (!this.lastAirportScanLla || now - this.lastAirportScanTime > 3e3) {
      shouldRescan = true;
    } else {
      const distFromLastScanNm = calculateDistanceNm(
        ownLla[0],
        ownLla[1],
        this.lastAirportScanLla[0],
        this.lastAirportScanLla[1]
      );
      if (distFromLastScanNm > 0.5) {
        shouldRescan = true;
      }
    }
    if (shouldRescan) {
      this.nearbyAirportsCache = getNearGeoFSRunways(ownLla[0], ownLla[1], this.settings.range);
      this.lastAirportScanLla = [ownLla[0], ownLla[1]];
      this.lastAirportScanTime = now;
    }
    const heading = ((_d = (_c = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _c.values) == null ? void 0 : _d.heading) || 0;
    const rangeMeters = this.settings.range * NM_TO_METERS;
    const radius = 85;
    const activeIcaos = /* @__PURE__ */ new Set();
    for (const rw of this.nearbyAirportsCache) {
      const distMeters = this.calculateDistance(ownLla[0], ownLla[1], rw.lat, rw.lon);
      if (distMeters > rangeMeters || distMeters < 80) continue;
      const icaoKey = rw.icao;
      activeIcaos.add(icaoKey);
      const normalizedDist = distMeters / rangeMeters;
      const distPx = normalizedDist * radius;
      const bearing = this.calculateBearing(ownLla[0], ownLla[1], rw.lat, rw.lon);
      const relBearing = (bearing - heading + 360) % 360;
      const angleRad = (relBearing - 90) * (Math.PI / 180);
      const x = Math.cos(angleRad) * distPx;
      const y = Math.sin(angleRad) * distPx;
      let el = this.airportDOMMap.get(icaoKey);
      if (!el) {
        el = document.createElement("div");
        el.className = "efi-radar-airport-blip";
        el.innerHTML = `
          <div class="efi-radar-airport-icon"></div>
          <span class="efi-radar-airport-label">${rw.icao}</span>
        `;
        layer.appendChild(el);
        this.airportDOMMap.set(icaoKey, el);
      }
      el.style.left = `calc(50% + ${(x * 0.5).toFixed(2)}%)`;
      el.style.top = `calc(50% + ${(y * 0.5).toFixed(2)}%)`;
    }
    for (const [icao, el] of this.airportDOMMap) {
      if (!activeIcaos.has(icao)) {
        el.remove();
        this.airportDOMMap.delete(icao);
      }
    }
  }
  /**
   * SVG Vector Navigation Layer:
   * Exclusively renders active Career Contract Destination Vector from aircraft center
   * directly to the destination airfield center.
   */
  static renderNavigationVectors() {
    var _a, _b, _c, _d;
    const svgLayer = document.querySelector(".efi-radar-svg-layer");
    const overlayLabels = document.querySelector(".efi-radar-overlay-labels");
    if (!svgLayer || !overlayLabels) return;
    if (!this.settings.showDestination) {
      svgLayer.innerHTML = "";
      overlayLabels.innerHTML = "";
      return;
    }
    const geofs = unsafeWindow.geofs;
    const ownLla = (_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation;
    if (!ownLla) {
      svgLayer.innerHTML = "";
      overlayLabels.innerHTML = "";
      return;
    }
    const careerModule2 = unsafeWindow.__efiCareerModule;
    const activeMission = careerModule2 == null ? void 0 : careerModule2.currentMission;
    if (!activeMission) {
      svgLayer.innerHTML = "";
      overlayLabels.innerHTML = "";
      return;
    }
    const heading = ((_d = (_c = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _c.values) == null ? void 0 : _d.heading) || 0;
    const rangeMeters = this.settings.range * NM_TO_METERS;
    const radius = 85;
    const cx = 100;
    const cy = 100;
    const dest = activeMission.destinationAirport;
    const distMeters = this.calculateDistance(ownLla[0], ownLla[1], dest.lat, dest.lon);
    const distNm = (distMeters / NM_TO_METERS).toFixed(1);
    const bearing = this.calculateBearing(ownLla[0], ownLla[1], dest.lat, dest.lon);
    const relBearing = (bearing - heading + 360) % 360;
    const angleRad = (relBearing - 90) * Math.PI / 180;
    const normalizedDist = distMeters / rangeMeters;
    const clampedDistPx = Math.min(normalizedDist, 1) * radius;
    const targetX = cx + Math.cos(angleRad) * clampedDistPx;
    const targetY = cy + Math.sin(angleRad) * clampedDistPx;
    const rTarget = 9.5;
    let svgContent = "";
    if (normalizedDist <= 1) {
      if (clampedDistPx > rTarget + 3) {
        const startX = cx + Math.cos(angleRad) * 4;
        const startY = cy + Math.sin(angleRad) * 4;
        const endX = targetX - Math.cos(angleRad) * rTarget;
        const endY = targetY - Math.sin(angleRad) * rTarget;
        svgContent += `
          <line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="#00e5ff" stroke-width="2.2" stroke-dasharray="4 3" opacity="0.95" />
        `;
      }
      svgContent += `
        <circle cx="${targetX.toFixed(1)}" cy="${targetY.toFixed(1)}" r="${rTarget}" fill="rgba(0, 229, 255, 0.18)" stroke="#00e5ff" stroke-width="1.8" stroke-dasharray="3 2" />
        <circle cx="${targetX.toFixed(1)}" cy="${targetY.toFixed(1)}" r="4.5" fill="none" stroke="#00e5ff" stroke-width="1.2" opacity="0.8" />
        <circle cx="${targetX.toFixed(1)}" cy="${targetY.toFixed(1)}" r="2" fill="#00e5ff" />
      `;
      const textY = targetY > 165 ? targetY - rTarget - 4 : targetY + rTarget + 10;
      svgContent += `
        <text x="${targetX.toFixed(1)}" y="${textY.toFixed(1)}" text-anchor="middle" fill="#00e5ff" font-family="monospace" font-size="8" font-weight="bold" filter="drop-shadow(0 0 3px black)">${activeMission.destinationIcao} (${distNm}NM)</text>
      `;
    } else {
      const edgeDistPx = radius;
      const edgeX = cx + Math.cos(angleRad) * edgeDistPx;
      const edgeY = cy + Math.sin(angleRad) * edgeDistPx;
      const startX = cx + Math.cos(angleRad) * 4;
      const startY = cy + Math.sin(angleRad) * 4;
      const lineEndX = edgeX - Math.cos(angleRad) * 6;
      const lineEndY = edgeY - Math.sin(angleRad) * 6;
      svgContent += `
        <line x1="${startX.toFixed(1)}" y1="${startY.toFixed(1)}" x2="${lineEndX.toFixed(1)}" y2="${lineEndY.toFixed(1)}" stroke="#00e5ff" stroke-width="2" stroke-dasharray="4 3" opacity="0.8" />
        <g transform="translate(${edgeX.toFixed(1)}, ${edgeY.toFixed(1)}) rotate(${relBearing.toFixed(1)})">
          <polygon points="0,-7 -5,4 5,4" fill="#00e5ff" stroke="#000" stroke-width="0.8" />
        </g>
      `;
      const labelDistPx = radius - 14;
      const labelX = cx + Math.cos(angleRad) * labelDistPx;
      const labelY = cy + Math.sin(angleRad) * labelDistPx + 3;
      svgContent += `
        <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="#00e5ff" font-family="monospace" font-size="7.5" font-weight="bold" filter="drop-shadow(0 0 3px black)">${activeMission.destinationIcao} ${distNm}NM</text>
      `;
    }
    svgLayer.innerHTML = svgContent;
    overlayLabels.innerHTML = "";
  }
  /**
   * Direct 60 FPS Multiplayer Target Scanner
   */
  static updateTargetsDirect() {
    var _a, _b, _c, _d, _e, _f, _g;
    if (!this.settings.showTraffic) {
      if (this.targets.size > 0) {
        this.targets.clear();
        for (const [, entry] of this.blipDOMMap) entry.rootEl.remove();
        this.blipDOMMap.clear();
      }
      return;
    }
    const geofs = unsafeWindow.geofs;
    const multiplayer = unsafeWindow.multiplayer;
    const own = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
    if (!own) return;
    const ownLla = own.llaLocation;
    if (!ownLla) return;
    const [ownLat, ownLon, ownAlt] = ownLla;
    const rangeMeters = this.settings.range * NM_TO_METERS;
    const now = Date.now();
    const activeIds = /* @__PURE__ */ new Set();
    const userPool = {};
    if ((multiplayer == null ? void 0 : multiplayer.users) && typeof multiplayer.users === "object") {
      Object.assign(userPool, multiplayer.users);
    }
    if ((multiplayer == null ? void 0 : multiplayer.visibleUsers) && typeof multiplayer.visibleUsers === "object") {
      Object.assign(userPool, multiplayer.visibleUsers);
    }
    for (const [userId, userData] of Object.entries(userPool)) {
      if (!userData) continue;
      const coords = userData.referenceCoord || userData.llaLocation || userData.coord || ((_b = userData.lastUpdate) == null ? void 0 : _b.co) || ((_c = userData.instance) == null ? void 0 : _c.llaLocation);
      if (!coords || !Array.isArray(coords) || coords.length < 2) continue;
      const targetLat = Number(coords[0]);
      const targetLon = Number(coords[1]);
      const targetAlt = Number(coords[2] || 0);
      if (isNaN(targetLat) || isNaN(targetLon) || targetLat === 0 && targetLon === 0) continue;
      if (this.settings.airborneTrafficOnly) {
        const rawSpeed = Number(
          ((_d = userData.lastUpdate) == null ? void 0 : _d.sp) || ((_e = userData.lastUpdate) == null ? void 0 : _e.gs) || userData.groundSpeed || ((_f = userData.lastUpdate) == null ? void 0 : _f.ki) || 0
        );
        const speedKts = rawSpeed > 100 ? rawSpeed : rawSpeed * 1.94384;
        const onGroundFlag = userData.onGround === true || ((_g = userData.lastUpdate) == null ? void 0 : _g.og) === true;
        const isDefinitivelyAirborne = targetAlt > 45 || speedKts > 35;
        if (!isDefinitivelyAirborne && (onGroundFlag || speedKts < 20 && targetAlt < 25)) {
          continue;
        }
      }
      const distance = this.calculateDistance(ownLat, ownLon, targetLat, targetLon);
      if (distance > rangeMeters || distance < 10) continue;
      const distanceNm = calculateDistanceNm(ownLat, ownLon, targetLat, targetLon);
      const bearing = this.calculateBearing(ownLat, ownLon, targetLat, targetLon);
      activeIds.add(userId);
      const callsign = String(
        userData.callsign || userData.cs || userData.name || userData.id || userId
      ).substring(0, 6);
      this.targets.set(userId, {
        id: userId,
        callsign,
        distance,
        distanceNm,
        bearing,
        altitude: targetAlt,
        relativeAltitude: targetAlt - ownAlt,
        aircraftType: String(userData.aircraft || userData.ac || "traffic"),
        lastUpdate: now
      });
    }
    for (const [id] of this.targets) {
      if (!activeIds.has(id)) {
        this.targets.delete(id);
      }
    }
  }
  static calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  static calculateBearing(lat1, lon1, lat2, lon2) {
    return calculateBearingDeg(lat1, lon1, lat2, lon2);
  }
  static injectStyles() {
    const styleId = "efi-radar-styles";
    if (document.getElementById(styleId)) return;
    const style2 = document.createElement("style");
    style2.id = styleId;
    style2.textContent = this.getStyles();
    document.head.appendChild(style2);
  }
};
__publicField(_RadarEngine, "isActive", false);
__publicField(_RadarEngine, "settings", { ...DEFAULT_SETTINGS });
__publicField(_RadarEngine, "targets", /* @__PURE__ */ new Map());
// Persistent Zero-Flicker DOM Caches
__publicField(_RadarEngine, "blipDOMMap", /* @__PURE__ */ new Map());
__publicField(_RadarEngine, "airportDOMMap", /* @__PURE__ */ new Map());
__publicField(_RadarEngine, "nearbyAirportsCache", []);
__publicField(_RadarEngine, "lastAirportScanLla", null);
__publicField(_RadarEngine, "lastAirportScanTime", 0);
__publicField(_RadarEngine, "sweepAngle", 0);
__publicField(_RadarEngine, "lastSweepTime", 0);
__publicField(_RadarEngine, "updateInterval", null);
__publicField(_RadarEngine, "sweepInterval", null);
let RadarEngine = _RadarEngine;
const log$f = Logger.create("RadarModule");
class RadarModule {
  constructor() {
    __publicField(this, "id", "radar");
    __publicField(this, "name", "Multiplayer Radar");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Cockpit radar display tracking nearby multiplayer aircraft in real-time");
    __publicField(this, "defaultEnabled", false);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(_core) {
    await RadarEngine.loadSettings();
    log$f.info("RadarModule initialized.");
  }
  async enable() {
    if (this._isEnabled) return;
    this._isEnabled = true;
    await RadarEngine.activate();
    log$f.info("RadarModule enabled");
  }
  async disable() {
    if (!this._isEnabled) return;
    this._isEnabled = false;
    RadarEngine.deactivate();
    log$f.info("RadarModule disabled");
  }
  getSettingsDefinition() {
    return {
      id: "radar",
      label: "Aircraft Radar",
      description: "Cockpit instrument radar tracking nearby aircraft"
    };
  }
}
const radarModule = new RadarModule();
class FinancialEngine {
  /**
   * Calculate Fixed Contract Price at the moment of mission generation / acceptance.
   * This value NEVER changes regardless of the actual path flown.
   */
  static calculateFixedContractRevenue(fixedDistanceNm, payload, rates) {
    const baseHandlingFee = rates.baseContractFee;
    let ratePerUnitNm = 0;
    let distanceRevenue = 0;
    if (payload.type === "passenger") {
      ratePerUnitNm = rates.passengerRatePerNm;
      distanceRevenue = payload.amount * fixedDistanceNm * ratePerUnitNm;
    } else {
      ratePerUnitNm = rates.cargoRatePerNm;
      distanceRevenue = payload.amount * fixedDistanceNm * ratePerUnitNm;
    }
    const grossRevenue = Math.round(baseHandlingFee + distanceRevenue);
    return {
      grossRevenue,
      ratePerUnitNm,
      baseHandlingFee
    };
  }
  /**
   * Final Settlement on Landing:
   * Calculates net income by taking the fixed contract revenue, adding performance incentives,
   * and deducting actual operational expenses (fuel burned, penalties, wear & tear).
   */
  static calculateSettlement(grossContractRevenue, fixedDistanceNm, ratePerUnitNm, baseHandlingFee, flightDurationMs, expectedDurationMs, maxGForce, touchdownVsfpm, burnedFuelGal, currentFuelRatePerGal, additionalFees) {
    let smoothnessBonus = 0;
    let landingPenalty = 0;
    let timingBonus = 0;
    if (touchdownVsfpm > -250) {
      smoothnessBonus += Math.round(grossContractRevenue * 0.1);
    } else if (touchdownVsfpm < -750) {
      landingPenalty += Math.round(grossContractRevenue * 0.35);
    } else if (touchdownVsfpm < -450) {
      landingPenalty += Math.round(grossContractRevenue * 0.15);
    }
    if (maxGForce > 3) {
      landingPenalty += Math.round(grossContractRevenue * 0.2);
    } else if (maxGForce > 2.2) {
      landingPenalty += Math.round(grossContractRevenue * 0.08);
    } else if (maxGForce <= 1.5) {
      smoothnessBonus += Math.round(grossContractRevenue * 0.05);
    }
    if (expectedDurationMs > 0 && flightDurationMs > 0) {
      const timeDiff = expectedDurationMs - flightDurationMs;
      const ratio = timeDiff / expectedDurationMs;
      timingBonus = Math.round(grossContractRevenue * Math.max(-0.1, Math.min(0.1, ratio)));
    }
    const totalBonusPenalty = smoothnessBonus + timingBonus - landingPenalty;
    const fuelCost = Math.round(burnedFuelGal * currentFuelRatePerGal);
    const landingFee = (additionalFees == null ? void 0 : additionalFees.landingFee) ?? 0;
    const maintenanceFee = (additionalFees == null ? void 0 : additionalFees.maintenanceFee) ?? 0;
    const totalExpenses = fuelCost + landingFee + maintenanceFee;
    const netIncome = Math.max(0, grossContractRevenue + totalBonusPenalty - totalExpenses);
    let rating = "C";
    const performanceRatio = (grossContractRevenue + totalBonusPenalty) / grossContractRevenue;
    if (landingPenalty === 0 && performanceRatio >= 1.1) rating = "S";
    else if (landingPenalty === 0 && performanceRatio >= 1) rating = "A";
    else if (landingPenalty <= grossContractRevenue * 0.15) rating = "B";
    else if (landingPenalty <= grossContractRevenue * 0.3) rating = "C";
    else rating = "D";
    return {
      fixedDistanceNm,
      baseHandlingFee,
      ratePerUnitNm,
      grossContractRevenue,
      smoothnessBonus,
      timingBonus,
      landingPenalty,
      totalBonusPenalty,
      burnedFuelGal: Number(burnedFuelGal.toFixed(2)),
      fuelPricePerGal: currentFuelRatePerGal,
      fuelCost,
      landingFee,
      maintenanceFee,
      totalExpenses,
      netIncome,
      rating
    };
  }
}
const log$e = Logger.create("FlightStateMachine");
const _FlightStateMachine = class _FlightStateMachine {
  // Minimum 1 NM flown to record
  constructor(eventBus) {
    __publicField(this, "eventBus");
    __publicField(this, "state", "PARKED");
    // Timers & Hysteresis counters
    __publicField(this, "airborneTimeMs", 0);
    __publicField(this, "groundContactTimeMs", 0);
    __publicField(this, "tracking", null);
    __publicField(this, "initialLiftoffCoords", null);
    this.eventBus = eventBus;
  }
  getState() {
    return this.state;
  }
  isAirborne() {
    return this.state === "AIRBORNE_CONFIRMED" || this.state === "IN_FLIGHT" || this.state === "TOUCHDOWN_PENDING";
  }
  getTrackingData() {
    return this.tracking;
  }
  /**
   * Called on every flight tick
   */
  update(tick) {
    const { deltaTime, kias, altitudeFt, verticalSpeedFpm, gForce, groundContact, lla } = tick;
    const deltaMs = deltaTime * 1e3;
    if (this.tracking && this.isAirborne()) {
      if (gForce > this.tracking.maxGForce) {
        this.tracking.maxGForce = Number(gForce.toFixed(2));
      }
      this.tracking.lastVerticalSpeedFpm = verticalSpeedFpm;
    }
    switch (this.state) {
      case "PARKED":
        if (!groundContact && altitudeFt > 80 && kias > 35) {
          log$e.info("Airborne spawn/reconnect detected in PARKED state. Initializing in-flight tracking.");
          this.handleConfirmedTakeoff(lla);
          this.transitionTo(
            "IN_FLIGHT"
            /* IN_FLIGHT */
          );
        } else if (kias > 5) {
          this.transitionTo(
            "TAXI"
            /* TAXI */
          );
        }
        break;
      case "TAXI":
        if (!groundContact && altitudeFt > 80 && kias > 35) {
          log$e.info("Airborne state detected in TAXI state. Initializing in-flight tracking.");
          this.handleConfirmedTakeoff(lla);
          this.transitionTo(
            "IN_FLIGHT"
            /* IN_FLIGHT */
          );
        } else if (kias > 35 && groundContact) {
          this.transitionTo(
            "TAKEOFF_ROLL"
            /* TAKEOFF_ROLL */
          );
        } else if (kias <= 1) {
          this.transitionTo(
            "PARKED"
            /* PARKED */
          );
        }
        break;
      case "TAKEOFF_ROLL":
        if (!groundContact && kias > 35) {
          this.airborneTimeMs = 0;
          this.initialLiftoffCoords = [lla[0], lla[1], lla[2]];
          this.transitionTo(
            "LIFTOFF_PENDING"
            /* LIFTOFF_PENDING */
          );
        } else if (kias < 20) {
          this.transitionTo(
            "TAXI"
            /* TAXI */
          );
        }
        break;
      case "LIFTOFF_PENDING":
        if (groundContact) {
          log$e.info("Bounce/Aborted takeoff detected. Reverting to TAKEOFF_ROLL (Mission preserved).");
          this.airborneTimeMs = 0;
          this.transitionTo(
            "TAKEOFF_ROLL"
            /* TAKEOFF_ROLL */
          );
          return;
        }
        this.airborneTimeMs += deltaMs;
        const distFromLiftoff = this.initialLiftoffCoords ? calculateGreatCircleNm(this.initialLiftoffCoords[0], this.initialLiftoffCoords[1], lla[0], lla[1]) : 0;
        if (this.airborneTimeMs >= _FlightStateMachine.MIN_TAKEOFF_TIME_MS && (distFromLiftoff >= _FlightStateMachine.MIN_TAKEOFF_DISTANCE_NM || altitudeFt >= _FlightStateMachine.MIN_TAKEOFF_ALT_FT)) {
          this.handleConfirmedTakeoff(lla);
          this.transitionTo(
            "AIRBORNE_CONFIRMED"
            /* AIRBORNE_CONFIRMED */
          );
        }
        break;
      case "AIRBORNE_CONFIRMED":
        this.transitionTo(
          "IN_FLIGHT"
          /* IN_FLIGHT */
        );
        break;
      case "IN_FLIGHT":
        if (groundContact) {
          this.groundContactTimeMs = 0;
          if (this.tracking) {
            this.tracking.touchdownVsfpm = verticalSpeedFpm;
          }
          log$e.info(`Touchdown detected! Vertical speed: ${verticalSpeedFpm.toFixed(0)} fpm`);
          this.eventBus.emit("flight:touchdown", {
            isHardLanding: verticalSpeedFpm < -500,
            verticalSpeedFpm,
            gForce
          });
          this.transitionTo(
            "TOUCHDOWN_PENDING"
            /* TOUCHDOWN_PENDING */
          );
        }
        break;
      case "TOUCHDOWN_PENDING":
        if (!groundContact && kias > 35) {
          log$e.info("Touch-and-Go detected! Aircraft airborne again. Continuing flight.");
          this.groundContactTimeMs = 0;
          this.transitionTo(
            "IN_FLIGHT"
            /* IN_FLIGHT */
          );
          return;
        }
        if (groundContact) {
          this.groundContactTimeMs += deltaMs;
          if (this.groundContactTimeMs >= _FlightStateMachine.MIN_LANDING_GROUND_TIME_MS && kias <= _FlightStateMachine.MAX_LANDING_TAXI_SPEED) {
            this.handleConfirmedLanding(lla);
            this.transitionTo(
              "LANDING_CONFIRMED"
              /* LANDING_CONFIRMED */
            );
          }
        }
        break;
      case "LANDING_CONFIRMED":
        this.tracking = null;
        this.transitionTo(
          kias > 5 ? "TAXI" : "PARKED"
          /* PARKED */
        );
        break;
    }
  }
  handleConfirmedTakeoff(lla) {
    var _a, _b;
    const originAp = findNearestAirport(lla[0], lla[1]);
    const now = Date.now();
    const careerModule2 = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.__efiCareerModule;
    const activeOrigin = (_b = careerModule2 == null ? void 0 : careerModule2.currentMission) == null ? void 0 : _b.originIcao;
    const depIcao = activeOrigin && activeOrigin !== "ORIG" ? activeOrigin : originAp.icao;
    this.tracking = {
      departureIcao: depIcao,
      departureCoords: [lla[0], lla[1], lla[2]],
      takeoffTimestamp: now,
      maxGForce: 1,
      lastVerticalSpeedFpm: 0,
      touchdownVsfpm: 0,
      flownDistanceNm: 0
    };
    log$e.info(`Official Takeoff Confirmed from ${depIcao} (${originAp.name || depIcao})`);
    this.eventBus.emit("flight:takeoff", {
      airportIcao: depIcao,
      coordinates: [lla[0], lla[1], lla[2]],
      timestamp: now
    });
  }
  handleConfirmedLanding(lla) {
    if (!this.tracking) return;
    const arrivalAp = findNearestAirport(lla[0], lla[1]);
    const now = Date.now();
    const flightDurationMs = now - this.tracking.takeoffTimestamp;
    const flownDistanceNm = calculateGreatCircleNm(
      this.tracking.departureCoords[0],
      this.tracking.departureCoords[1],
      lla[0],
      lla[1]
    );
    if (flightDurationMs < _FlightStateMachine.MIN_TOTAL_FLIGHT_TIME_MS && flownDistanceNm < _FlightStateMachine.MIN_TOTAL_FLIGHT_DIST_NM) {
      log$e.warn(`Flight too short to record (${(flightDurationMs / 1e3).toFixed(0)}s, ${flownDistanceNm} NM). Skipping.`);
      return;
    }
    log$e.info(
      `Official Landing Confirmed at ${arrivalAp.icao} (${arrivalAp.name}). Duration: ${(flightDurationMs / 6e4).toFixed(1)}m, Distance: ${flownDistanceNm} NM`
    );
    this.eventBus.emit("flight:landed", {
      airportIcao: arrivalAp.icao,
      coordinates: [lla[0], lla[1], lla[2]],
      departureIcao: this.tracking.departureIcao,
      departureCoords: this.tracking.departureCoords,
      timestamp: now,
      flightDurationMs,
      flownDistanceNm,
      maxGForce: this.tracking.maxGForce,
      touchdownVsfpm: this.tracking.touchdownVsfpm
    });
  }
  transitionTo(newState) {
    if (this.state !== newState) {
      log$e.debug(`FlightState: ${this.state} → ${newState}`);
      this.state = newState;
    }
  }
  reset() {
    this.state = "PARKED";
    this.airborneTimeMs = 0;
    this.groundContactTimeMs = 0;
    this.tracking = null;
    this.initialLiftoffCoords = null;
  }
};
// Requirements thresholds
__publicField(_FlightStateMachine, "MIN_TAKEOFF_TIME_MS", 15e3);
// 15 seconds continuous airborne
__publicField(_FlightStateMachine, "MIN_TAKEOFF_DISTANCE_NM", 0.5);
// 0.5 NM from liftoff point
__publicField(_FlightStateMachine, "MIN_TAKEOFF_ALT_FT", 100);
// 100 ft AGL/climb
__publicField(_FlightStateMachine, "MIN_LANDING_GROUND_TIME_MS", 5e3);
// 5 seconds continuous ground contact
__publicField(_FlightStateMachine, "MAX_LANDING_TAXI_SPEED", 25);
// < 25 kts to confirm full stop/landing
__publicField(_FlightStateMachine, "MIN_TOTAL_FLIGHT_TIME_MS", 45e3);
// Minimum 45s flight to record
__publicField(_FlightStateMachine, "MIN_TOTAL_FLIGHT_DIST_NM", 1);
let FlightStateMachine = _FlightStateMachine;
const log$d = Logger.create("MarketEngine");
class MarketEngine {
  // Fixed base contract fee ($)
  static init(seedString = "GeoFSCareerSeed") {
    let hash = 0;
    for (let i = 0; i < seedString.length; i++) {
      const char = seedString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    this.seed = Math.abs(hash) || 42;
    log$d.info(`MarketEngine initialized with seed: ${this.seed}`);
  }
  static intHash(key) {
    let h = (key ^ this.seed * 2654435761) >>> 0;
    h = Math.imul(h ^ h >>> 16, 73244475);
    h = Math.imul(h ^ h >>> 13, 73244475);
    h = (h ^ h >>> 16) >>> 0;
    return h / 4294967296;
  }
  static getAnchor(dayKey, hour, channel) {
    const fluctuation = 0.15;
    const key = dayKey * 1e3 + hour * 10 + channel;
    const raw = this.intHash(key);
    return (raw * 2 - 1) * fluctuation;
  }
  static getDayKey(date) {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();
    return year * 400 + month * 32 + day;
  }
  static getRatesForTime(date) {
    const dayKey = this.getDayKey(date);
    const hour = date.getUTCHours();
    const minute = date.getUTCMinutes();
    const second = date.getUTCSeconds();
    const t = (minute * 60 + second) / 3600;
    const fuelA = this.getAnchor(dayKey, hour, 4);
    const fuelB = this.getAnchor(dayKey, (hour + 1) % 25, 5);
    const fuelMod = fuelA + (fuelB - fuelA) * t;
    const paxIndepA = this.getAnchor(dayKey, hour, 0);
    const paxIndepB = this.getAnchor(dayKey, (hour + 1) % 25, 1);
    const paxIndep = paxIndepA + (paxIndepB - paxIndepA) * t;
    const paxMod = fuelMod * 0.7 + paxIndep * 0.3;
    const cargoIndepA = this.getAnchor(dayKey, hour, 2);
    const cargoIndepB = this.getAnchor(dayKey, (hour + 1) % 25, 3);
    const cargoIndep = cargoIndepA + (cargoIndepB - cargoIndepA) * t;
    const cargoMod = fuelMod * 0.7 + cargoIndep * 0.3;
    return {
      passengerRatePerNm: Number((this.BASE_PAX_RATE * (1 + paxMod)).toFixed(4)),
      cargoRatePerNm: Number((this.BASE_CARGO_RATE * (1 + cargoMod)).toFixed(6)),
      fuelRatePerGal: Number((this.BASE_FUEL_RATE * (1 + fuelMod)).toFixed(2)),
      baseContractFee: this.BASE_CONTRACT_FEE
    };
  }
  static getCurrentRates() {
    return this.getRatesForTime(/* @__PURE__ */ new Date());
  }
  static getTodaysTrend() {
    const trend = [];
    const now = /* @__PURE__ */ new Date();
    const startOfDay = new Date(now);
    startOfDay.setUTCHours(0, 0, 0, 0);
    for (let h = 0; h <= 24; h++) {
      const d = new Date(startOfDay.getTime() + h * 36e5);
      trend.push({
        hour: h,
        rates: this.getRatesForTime(d)
      });
    }
    return trend;
  }
}
__publicField(MarketEngine, "seed", 42);
// Base constants
__publicField(MarketEngine, "BASE_PAX_RATE", 0.45);
// $/pax/NM
__publicField(MarketEngine, "BASE_CARGO_RATE", 5e-3);
// $/kg/NM
__publicField(MarketEngine, "BASE_FUEL_RATE", 5.8);
// $/gal
__publicField(MarketEngine, "BASE_CONTRACT_FEE", 250);
const AIRCRAFT_TRANSPORT_PRESETS = {
  // General Aviation
  "1": {
    name: "Piper J-3 Cub",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 45,
    cruiseSpeedKts: 65,
    maxRangeNm: 190,
    serviceCeilingFt: 11500,
    requiredRankTier: 0
  },
  "2": {
    name: "Cessna 172 Skyhawk",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 3,
    maxCargoKg: 120,
    cruiseSpeedKts: 122,
    maxRangeNm: 640,
    serviceCeilingFt: 14e3,
    requiredRankTier: 0
  },
  "3": {
    name: "Dassault Mirage 2000",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 100,
    cruiseSpeedKts: 550,
    maxRangeNm: 1800,
    serviceCeilingFt: 5e4,
    requiredRankTier: 3
  },
  "7": {
    name: "Supermarine Spitfire Mk IX",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 60,
    cruiseSpeedKts: 280,
    maxRangeNm: 650,
    serviceCeilingFt: 35e3,
    requiredRankTier: 1
  },
  "8": {
    name: "Alphajet",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 80,
    cruiseSpeedKts: 450,
    maxRangeNm: 1500,
    serviceCeilingFt: 48e3,
    requiredRankTier: 1
  },
  "9": {
    name: "Major Tom (Hot Air Balloon)",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 2,
    maxCargoKg: 60,
    cruiseSpeedKts: 20,
    maxRangeNm: 35,
    serviceCeilingFt: 1e4,
    requiredRankTier: 0
  },
  "11": {
    name: "SZD-48-3 Jantar (Glider)",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 20,
    cruiseSpeedKts: 70,
    maxRangeNm: 150,
    serviceCeilingFt: 15e3,
    requiredRankTier: 0
  },
  "15": {
    name: "North American P-51D Mustang",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 90,
    cruiseSpeedKts: 315,
    maxRangeNm: 1400,
    serviceCeilingFt: 41900,
    requiredRankTier: 1
  },
  "18": {
    name: "General Dynamics F-16 Fighting Falcon",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 150,
    cruiseSpeedKts: 575,
    maxRangeNm: 2280,
    serviceCeilingFt: 5e4,
    requiredRankTier: 3
  },
  "20": {
    name: "Aérospatiale/BAC Concorde",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 100,
    maxCargoKg: 8500,
    cruiseSpeedKts: 1150,
    maxRangeNm: 3900,
    serviceCeilingFt: 6e4,
    requiredRankTier: 3
  },
  "27": {
    name: "Sukhoi Su-35 Flanker-E",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 180,
    cruiseSpeedKts: 600,
    maxRangeNm: 2500,
    serviceCeilingFt: 55e3,
    requiredRankTier: 3
  },
  "29": {
    name: "Boeing F/A-18F Super Hornet",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 150,
    cruiseSpeedKts: 560,
    maxRangeNm: 1800,
    serviceCeilingFt: 5e4,
    requiredRankTier: 3
  },
  "12": {
    name: "Pitts Special S-1",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 0,
    maxCargoKg: 30,
    cruiseSpeedKts: 150,
    maxRangeNm: 300,
    serviceCeilingFt: 15e3,
    requiredRankTier: 0
  },
  "13": {
    name: "Extra 300S",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 40,
    cruiseSpeedKts: 175,
    maxRangeNm: 420,
    serviceCeilingFt: 16e3,
    requiredRankTier: 0
  },
  "14": {
    name: "Douglas DC-3",
    category: "Regional",
    silhouette: "turboprop",
    maxPassengers: 28,
    maxCargoKg: 2700,
    cruiseSpeedKts: 180,
    maxRangeNm: 1300,
    serviceCeilingFt: 23200,
    requiredRankTier: 1
  },
  "16": {
    name: "Beechcraft Baron 58",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 5,
    maxCargoKg: 450,
    cruiseSpeedKts: 202,
    maxRangeNm: 1050,
    serviceCeilingFt: 20688,
    requiredRankTier: 1
  },
  "21": {
    name: "de Havilland Canada DHC-2 Beaver",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 6,
    maxCargoKg: 950,
    cruiseSpeedKts: 125,
    maxRangeNm: 455,
    serviceCeilingFt: 18e3,
    requiredRankTier: 0
  },
  "26": {
    name: "de Havilland Canada DHC-6 Twin Otter",
    category: "Regional",
    silhouette: "turboprop",
    maxPassengers: 19,
    maxCargoKg: 1850,
    cruiseSpeedKts: 160,
    maxRangeNm: 775,
    serviceCeilingFt: 25e3,
    requiredRankTier: 1
  },
  "28": {
    name: "Lockheed L-1049 Super Constellation",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 85,
    maxCargoKg: 6500,
    cruiseSpeedKts: 280,
    maxRangeNm: 2800,
    serviceCeilingFt: 24e3,
    requiredRankTier: 2
  },
  "40": {
    name: "Robin DR400",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 3,
    maxCargoKg: 110,
    cruiseSpeedKts: 135,
    maxRangeNm: 580,
    serviceCeilingFt: 14e3,
    requiredRankTier: 0
  },
  "51": {
    name: "Hughes 500D",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 4,
    maxCargoKg: 450,
    cruiseSpeedKts: 135,
    maxRangeNm: 335,
    serviceCeilingFt: 16e3,
    requiredRankTier: 1
  },
  "52": {
    name: "Bell 206 JetRanger",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 4,
    maxCargoKg: 500,
    cruiseSpeedKts: 115,
    maxRangeNm: 374,
    serviceCeilingFt: 13500,
    requiredRankTier: 1
  },
  "102": {
    name: "Robinson R22",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 50,
    cruiseSpeedKts: 96,
    maxRangeNm: 200,
    serviceCeilingFt: 14e3,
    requiredRankTier: 0
  },
  // Regional Airliners & Turboprops
  "6": {
    name: "Embraer EMB 120 Brasilia",
    category: "Regional",
    silhouette: "turboprop",
    maxPassengers: 30,
    maxCargoKg: 3300,
    cruiseSpeedKts: 298,
    maxRangeNm: 945,
    serviceCeilingFt: 3e4,
    requiredRankTier: 1
  },
  "2003": {
    name: "Embraer E-Jet E190",
    category: "Regional",
    silhouette: "regional",
    maxPassengers: 106,
    maxCargoKg: 13e3,
    cruiseSpeedKts: 440,
    maxRangeNm: 2400,
    serviceCeilingFt: 41e3,
    requiredRankTier: 2
  },
  "2769": {
    name: "Bombardier CRJ-700",
    category: "Regional",
    silhouette: "regional",
    maxPassengers: 70,
    maxCargoKg: 8500,
    cruiseSpeedKts: 445,
    maxRangeNm: 1500,
    serviceCeilingFt: 41e3,
    requiredRankTier: 2
  },
  "2864": {
    name: "Beechcraft Super King Air B200",
    category: "VIP",
    silhouette: "turboprop",
    maxPassengers: 9,
    maxCargoKg: 1100,
    cruiseSpeedKts: 280,
    maxRangeNm: 1580,
    serviceCeilingFt: 35e3,
    requiredRankTier: 1
  },
  "3054": {
    name: "Embraer Phenom 100",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 5,
    maxCargoKg: 600,
    cruiseSpeedKts: 390,
    maxRangeNm: 1178,
    serviceCeilingFt: 41e3,
    requiredRankTier: 1
  },
  "3140": {
    name: "Cessna Citation X",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 8,
    maxCargoKg: 850,
    cruiseSpeedKts: 525,
    maxRangeNm: 3460,
    serviceCeilingFt: 51e3,
    requiredRankTier: 2
  },
  "3460": {
    name: "ATR 72-600",
    category: "Regional",
    silhouette: "turboprop",
    maxPassengers: 72,
    maxCargoKg: 7500,
    cruiseSpeedKts: 275,
    maxRangeNm: 825,
    serviceCeilingFt: 25e3,
    requiredRankTier: 1
  },
  // Commercial Narrow-body & Wide-body Airliners
  "4": {
    name: "Boeing 737-800",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 189,
    maxCargoKg: 18200,
    cruiseSpeedKts: 450,
    maxRangeNm: 3115,
    serviceCeilingFt: 41e3,
    requiredRankTier: 2
  },
  "5": {
    name: "Embraer Phenom 100",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 5,
    maxCargoKg: 600,
    cruiseSpeedKts: 390,
    maxRangeNm: 1178,
    serviceCeilingFt: 41e3,
    requiredRankTier: 1
  },
  "24": {
    name: "Boeing 777-200ER",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 396,
    maxCargoKg: 44e3,
    cruiseSpeedKts: 490,
    maxRangeNm: 7370,
    serviceCeilingFt: 43100,
    requiredRankTier: 3
  },
  "252": {
    name: "Airbus A380-800",
    category: "Airliner",
    silhouette: "heavy",
    maxPassengers: 555,
    maxCargoKg: 65e3,
    cruiseSpeedKts: 490,
    maxRangeNm: 8e3,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  "238": {
    name: "Airbus A320neo",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 180,
    maxCargoKg: 16600,
    cruiseSpeedKts: 450,
    maxRangeNm: 3500,
    serviceCeilingFt: 39800,
    requiredRankTier: 2
  },
  "242": {
    name: "Boeing 787-9 Dreamliner",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 290,
    maxCargoKg: 35e3,
    cruiseSpeedKts: 488,
    maxRangeNm: 7635,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  "1001": {
    name: "Boeing 777-200LR",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 317,
    maxCargoKg: 38e3,
    cruiseSpeedKts: 490,
    maxRangeNm: 8555,
    serviceCeilingFt: 43100,
    requiredRankTier: 3
  },
  "1003": {
    name: "Boeing 747-400",
    category: "Airliner",
    silhouette: "heavy",
    maxPassengers: 416,
    maxCargoKg: 58e3,
    cruiseSpeedKts: 493,
    maxRangeNm: 7260,
    serviceCeilingFt: 45100,
    requiredRankTier: 3
  },
  "1007": {
    name: "Antonov An-225 Mriya",
    category: "Cargo",
    silhouette: "heavy",
    maxPassengers: 0,
    maxCargoKg: 25e4,
    cruiseSpeedKts: 430,
    maxRangeNm: 8300,
    serviceCeilingFt: 36e3,
    requiredRankTier: 3
  },
  "1025": {
    name: "Concorde",
    category: "VIP",
    silhouette: "airliner",
    maxPassengers: 100,
    maxCargoKg: 9500,
    cruiseSpeedKts: 1150,
    maxRangeNm: 3900,
    serviceCeilingFt: 6e4,
    requiredRankTier: 3
  },
  "2843": {
    name: "Airbus A350-900",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 325,
    maxCargoKg: 42e3,
    cruiseSpeedKts: 488,
    maxRangeNm: 8100,
    serviceCeilingFt: 43100,
    requiredRankTier: 3
  },
  "4140": {
    name: "Boeing 747-8F Freighter",
    category: "Cargo",
    silhouette: "heavy",
    maxPassengers: 0,
    maxCargoKg: 137700,
    cruiseSpeedKts: 490,
    maxRangeNm: 4390,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  "4949": {
    name: "Boeing C-17 Globemaster III",
    category: "Cargo",
    silhouette: "heavy",
    maxPassengers: 102,
    maxCargoKg: 77500,
    cruiseSpeedKts: 450,
    maxRangeNm: 2420,
    serviceCeilingFt: 45e3,
    requiredRankTier: 3
  },
  "1024": {
    name: "McDonnell Douglas F-15 Eagle",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 180,
    cruiseSpeedKts: 570,
    maxRangeNm: 2600,
    serviceCeilingFt: 6e4,
    requiredRankTier: 3
  },
  "2310": {
    name: "Grumman F-14 Tomcat",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 150,
    cruiseSpeedKts: 550,
    maxRangeNm: 1600,
    serviceCeilingFt: 5e4,
    requiredRankTier: 3
  },
  "2364": {
    name: "Eurofighter Typhoon",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 120,
    cruiseSpeedKts: 580,
    maxRangeNm: 2e3,
    serviceCeilingFt: 55e3,
    requiredRankTier: 3
  },
  "2556": {
    name: "Fairchild Republic A-10 Thunderbolt II",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 200,
    cruiseSpeedKts: 300,
    maxRangeNm: 2200,
    serviceCeilingFt: 45e3,
    requiredRankTier: 2
  },
  "2581": {
    name: "Lockheed Martin F-22 Raptor",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 150,
    cruiseSpeedKts: 620,
    maxRangeNm: 1800,
    serviceCeilingFt: 65e3,
    requiredRankTier: 3
  },
  "2788": {
    name: "Antonov An-225 Mriya",
    category: "Cargo",
    silhouette: "heavy",
    maxPassengers: 0,
    maxCargoKg: 25e4,
    cruiseSpeedKts: 430,
    maxRangeNm: 8300,
    serviceCeilingFt: 36e3,
    requiredRankTier: 3
  },
  "2808": {
    name: "Mitsubishi A6M Zero",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 50,
    cruiseSpeedKts: 200,
    maxRangeNm: 1600,
    serviceCeilingFt: 33e3,
    requiredRankTier: 1
  },
  "2857": {
    name: "Mikoyan MiG-29 Fulcrum",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 120,
    cruiseSpeedKts: 550,
    maxRangeNm: 1150,
    serviceCeilingFt: 55e3,
    requiredRankTier: 3
  },
  "2948": {
    name: "Lockheed Martin F-35 Lightning II",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 140,
    cruiseSpeedKts: 550,
    maxRangeNm: 1500,
    serviceCeilingFt: 5e4,
    requiredRankTier: 3
  },
  "2988": {
    name: "Sukhoi Su-27 Flanker",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 160,
    cruiseSpeedKts: 580,
    maxRangeNm: 2150,
    serviceCeilingFt: 62e3,
    requiredRankTier: 3
  },
  "3591": {
    name: "Lockheed SR-71 Blackbird",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 100,
    cruiseSpeedKts: 1800,
    maxRangeNm: 2900,
    serviceCeilingFt: 85e3,
    requiredRankTier: 3
  },
  "3617": {
    name: "Saab JAS 39 Gripen",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 120,
    cruiseSpeedKts: 560,
    maxRangeNm: 1700,
    serviceCeilingFt: 5e4,
    requiredRankTier: 3
  },
  "4251": {
    name: "Messerschmitt Bf 109",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 50,
    cruiseSpeedKts: 280,
    maxRangeNm: 450,
    serviceCeilingFt: 39e3,
    requiredRankTier: 1
  },
  "5229": {
    name: "McDonnell Douglas F-4 Phantom II",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 180,
    cruiseSpeedKts: 540,
    maxRangeNm: 1450,
    serviceCeilingFt: 6e4,
    requiredRankTier: 3
  },
  "5347": {
    name: "Northrop T-38 Talon",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 80,
    cruiseSpeedKts: 480,
    maxRangeNm: 950,
    serviceCeilingFt: 5e4,
    requiredRankTier: 2
  },
  "5405": {
    name: "Dassault Rafale",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 140,
    cruiseSpeedKts: 575,
    maxRangeNm: 2e3,
    serviceCeilingFt: 52e3,
    requiredRankTier: 3
  },
  "5431": {
    name: "Sukhoi Su-57 Felon",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 160,
    cruiseSpeedKts: 600,
    maxRangeNm: 2100,
    serviceCeilingFt: 65e3,
    requiredRankTier: 3
  }
};
const CATEGORY_TRANSPORT_PRESETS = {
  singleEngine: {
    name: "Single Engine Piston",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 3,
    maxCargoKg: 120,
    cruiseSpeedKts: 120,
    maxRangeNm: 600,
    serviceCeilingFt: 14e3,
    requiredRankTier: 0
  },
  twinPistonEngine: {
    name: "Twin Piston Aircraft",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 5,
    maxCargoKg: 450,
    cruiseSpeedKts: 190,
    maxRangeNm: 1e3,
    serviceCeilingFt: 2e4,
    requiredRankTier: 1
  },
  twinTurboprop: {
    name: "Twin Turboprop Regional",
    category: "Regional",
    silhouette: "turboprop",
    maxPassengers: 19,
    maxCargoKg: 2e3,
    cruiseSpeedKts: 260,
    maxRangeNm: 1200,
    serviceCeilingFt: 25e3,
    requiredRankTier: 1
  },
  twinjetNarrowBody: {
    name: "Narrow-body Jet Airliner",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 160,
    maxCargoKg: 16e3,
    cruiseSpeedKts: 450,
    maxRangeNm: 3e3,
    serviceCeilingFt: 39e3,
    requiredRankTier: 2
  },
  twinjetWideBody: {
    name: "Wide-body Jet Airliner",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 350,
    maxCargoKg: 4e4,
    cruiseSpeedKts: 490,
    maxRangeNm: 7e3,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  quadjet: {
    name: "Heavy Quadjet Airliner",
    category: "Airliner",
    silhouette: "heavy",
    maxPassengers: 450,
    maxCargoKg: 55e3,
    cruiseSpeedKts: 490,
    maxRangeNm: 7500,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  privateJet: {
    name: "Business Jet",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 8,
    maxCargoKg: 800,
    cruiseSpeedKts: 440,
    maxRangeNm: 2200,
    serviceCeilingFt: 43e3,
    requiredRankTier: 2
  },
  fighterJet: {
    name: "Fighter Jet",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 1,
    maxCargoKg: 100,
    cruiseSpeedKts: 550,
    maxRangeNm: 1200,
    serviceCeilingFt: 5e4,
    requiredRankTier: 2
  },
  fighter: {
    name: "Historical Warbird",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 60,
    cruiseSpeedKts: 260,
    maxRangeNm: 650,
    serviceCeilingFt: 25e3,
    requiredRankTier: 1
  },
  glider: {
    name: "Glider / Sailplane",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 1,
    maxCargoKg: 20,
    cruiseSpeedKts: 65,
    maxRangeNm: 120,
    serviceCeilingFt: 15e3,
    requiredRankTier: 0
  },
  heavy: {
    name: "Heavy Transport / Cargo",
    category: "Cargo",
    silhouette: "heavy",
    maxPassengers: 0,
    maxCargoKg: 1e5,
    cruiseSpeedKts: 450,
    maxRangeNm: 4500,
    serviceCeilingFt: 4e4,
    requiredRankTier: 3
  },
  heavyCargo: {
    name: "Heavy Cargo Transport",
    category: "Cargo",
    silhouette: "heavy",
    maxPassengers: 0,
    maxCargoKg: 12e4,
    cruiseSpeedKts: 460,
    maxRangeNm: 5e3,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  helicopter: {
    name: "Helicopter",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 4,
    maxCargoKg: 450,
    cruiseSpeedKts: 120,
    maxRangeNm: 350,
    serviceCeilingFt: 15e3,
    requiredRankTier: 1
  },
  turbopropCommuter: {
    name: "Turboprop Commuter",
    category: "Regional",
    silhouette: "turboprop",
    maxPassengers: 48,
    maxCargoKg: 4500,
    cruiseSpeedKts: 280,
    maxRangeNm: 1e3,
    serviceCeilingFt: 25e3,
    requiredRankTier: 1
  },
  regionalJet: {
    name: "Regional Jet",
    category: "Regional",
    silhouette: "regional",
    maxPassengers: 85,
    maxCargoKg: 9500,
    cruiseSpeedKts: 440,
    maxRangeNm: 1800,
    serviceCeilingFt: 41e3,
    requiredRankTier: 2
  },
  businessJet: {
    name: "Business Jet",
    category: "VIP",
    silhouette: "business",
    maxPassengers: 8,
    maxCargoKg: 850,
    cruiseSpeedKts: 460,
    maxRangeNm: 2500,
    serviceCeilingFt: 45e3,
    requiredRankTier: 2
  },
  wideBody4Engine: {
    name: "Wide-body 4-Engine Heavy",
    category: "Airliner",
    silhouette: "heavy",
    maxPassengers: 450,
    maxCargoKg: 6e4,
    cruiseSpeedKts: 490,
    maxRangeNm: 7500,
    serviceCeilingFt: 43e3,
    requiredRankTier: 3
  },
  narrowBody4Engine: {
    name: "Narrow-body 4-Engine",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 140,
    maxCargoKg: 14e3,
    cruiseSpeedKts: 420,
    maxRangeNm: 3500,
    serviceCeilingFt: 38e3,
    requiredRankTier: 2
  },
  trijet: {
    name: "Trijet Airliner",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 280,
    maxCargoKg: 35e3,
    cruiseSpeedKts: 480,
    maxRangeNm: 5500,
    serviceCeilingFt: 42e3,
    requiredRankTier: 3
  },
  twinjetNarrowBody2: {
    name: "Narrow-body Jet Airliner",
    category: "Airliner",
    silhouette: "airliner",
    maxPassengers: 160,
    maxCargoKg: 16e3,
    cruiseSpeedKts: 450,
    maxRangeNm: 3e3,
    serviceCeilingFt: 39e3,
    requiredRankTier: 2
  },
  rearMountedTwinJet: {
    name: "Rear-mounted Twinjet",
    category: "Regional",
    silhouette: "regional",
    maxPassengers: 100,
    maxCargoKg: 11e3,
    cruiseSpeedKts: 440,
    maxRangeNm: 2200,
    serviceCeilingFt: 41e3,
    requiredRankTier: 2
  },
  default: {
    name: "Standard Aircraft",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 3,
    maxCargoKg: 150,
    cruiseSpeedKts: 130,
    maxRangeNm: 600,
    serviceCeilingFt: 14e3,
    requiredRankTier: 0
  }
};
function findAircraftGroup(aircraftId, aircraftName) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const idStr = String(aircraftId);
  for (const [groupName, ids] of Object.entries(groups)) {
    if (Array.isArray(ids) && ids.includes(idStr)) {
      return groupName;
    }
  }
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  const name = aircraftName || ((_c = (_b = geofs == null ? void 0 : geofs.aircraftList) == null ? void 0 : _b[idStr]) == null ? void 0 : _c.name) || (String((_e = (_d = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _d.instance) == null ? void 0 : _e.id) === idStr ? (_h = (_g = (_f = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _f.instance) == null ? void 0 : _g.definition) == null ? void 0 : _h.name : "");
  if (name) {
    const nameLower = name.toLowerCase();
    if (nameLower.includes("fighter") || nameLower.includes("f-1") || nameLower.includes("f-2") || nameLower.includes("f-3") || nameLower.includes("f/a-18") || nameLower.includes("f-14") || nameLower.includes("f-15") || nameLower.includes("f-16") || nameLower.includes("f-22") || nameLower.includes("f-35") || nameLower.includes("f-4") || nameLower.includes("f-5") || nameLower.includes("mirage") || nameLower.includes("rafale") || nameLower.includes("typhoon") || nameLower.includes("eurofighter") || nameLower.includes("gripen") || nameLower.includes("mig-") || nameLower.includes("su-") || nameLower.includes("sukhoi") || nameLower.includes("harrier") || nameLower.includes("tornado") || nameLower.includes("a-10")) {
      return "fighterJet";
    }
    if (nameLower.includes("phenom") || nameLower.includes("citation") || nameLower.includes("learjet") || nameLower.includes("gulfstream") || nameLower.includes("challenger") || nameLower.includes("global express") || nameLower.includes("falcon") || nameLower.includes("hawker") || nameLower.includes("hondajet") || nameLower.includes("pc-24") || nameLower.includes("business") || nameLower.includes("bizjet")) {
      return "businessJet";
    }
    if (nameLower.includes("an-124") || nameLower.includes("an-225") || nameLower.includes("mriya") || nameLower.includes("beluga") || nameLower.includes("c-5") || nameLower.includes("c-17") || nameLower.includes("cargo") && (nameLower.includes("747") || nameLower.includes("777"))) {
      return "heavyCargo";
    }
    if (nameLower.includes("747") || nameLower.includes("380")) {
      return "wideBody4Engine";
    }
    if (nameLower.includes("777") || nameLower.includes("787") || nameLower.includes("350") || nameLower.includes("330") || nameLower.includes("340") || nameLower.includes("dc-10") || nameLower.includes("md-11")) {
      return "twinjetWideBody";
    }
    if (nameLower.includes("737") || nameLower.includes("320") || nameLower.includes("321") || nameLower.includes("319") || nameLower.includes("757") || nameLower.includes("727") || nameLower.includes("717") || nameLower.includes("md-8") || nameLower.includes("c919") || nameLower.includes("airliner")) {
      return "twinjetNarrowBody";
    }
    if (nameLower.includes("crj") || nameLower.includes("erj") || nameLower.includes("e-jet") || nameLower.includes("e170") || nameLower.includes("e175") || nameLower.includes("e190") || nameLower.includes("e195") || nameLower.includes("a220") || nameLower.includes("superjet") || nameLower.includes("regional")) {
      return "regionalJet";
    }
    if (nameLower.includes("atr") || nameLower.includes("dash 8") || nameLower.includes("q400") || nameLower.includes("king air") || nameLower.includes("saab") || nameLower.includes("twin otter") || nameLower.includes("commuter") || nameLower.includes("turboprop")) {
      return "turbopropCommuter";
    }
    if (nameLower.includes("bell") || nameLower.includes("robinson") || nameLower.includes("r22") || nameLower.includes("r44") || nameLower.includes("helicopter") || nameLower.includes("copter")) {
      return "helicopter";
    }
    if (nameLower.includes("cessna") || nameLower.includes("cub") || nameLower.includes("piper") || nameLower.includes("bonanza") || nameLower.includes("baron") || nameLower.includes("cirrus") || nameLower.includes("extra") || nameLower.includes("prop")) {
      return "singleEngine";
    }
  }
  return null;
}
function getAircraftTransportPreset(aircraftId, fallbackCategory, massKg = 2e3) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const geofs = (_a = typeof unsafeWindow !== "undefined" ? unsafeWindow : globalThis) == null ? void 0 : _a.geofs;
  const curDef = (_c = (_b = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _b.instance) == null ? void 0 : _c.definition;
  const curId = (_e = (_d = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _d.instance) == null ? void 0 : _e.id;
  if (aircraftId !== void 0 && aircraftId !== null) {
    const idStr = String(aircraftId);
    const liveName = (_g = (_f = geofs == null ? void 0 : geofs.aircraftList) == null ? void 0 : _f[idStr]) == null ? void 0 : _g.name;
    if (AIRCRAFT_TRANSPORT_PRESETS[idStr]) {
      return {
        ...AIRCRAFT_TRANSPORT_PRESETS[idStr],
        id: idStr,
        name: liveName || AIRCRAFT_TRANSPORT_PRESETS[idStr].name
      };
    }
    const groupName = findAircraftGroup(idStr, liveName);
    if (groupName && CATEGORY_TRANSPORT_PRESETS[groupName]) {
      return {
        ...CATEGORY_TRANSPORT_PRESETS[groupName],
        id: idStr,
        name: liveName || CATEGORY_TRANSPORT_PRESETS[groupName].name
      };
    }
  }
  if (curDef && (aircraftId === void 0 || String(aircraftId) === String(curId))) {
    const liveMass = Number(curDef.mass) || massKg;
    const vno = Number((_h = curDef.Vspeeds) == null ? void 0 : _h.VNO) || Math.round(Number(((_i = curDef.Vspeeds) == null ? void 0 : _i.VNE) || 0) * 0.8) || 0;
    const hasJet = Array.isArray(curDef.engines) && curDef.engines.some((e) => e.afterBurnerThrust || e.thrust && e.thrust > 25e3);
    const nameLower = String(curDef.name || "").toLowerCase();
    const isFighter = nameLower.includes("fighter") || nameLower.includes("f-") || nameLower.includes("su-") || nameLower.includes("mig-") || hasJet && liveMass < 35e3 && vno > 350;
    if (isFighter) {
      const speed = Math.max(480, Math.round(vno || 560));
      return {
        id: String(curId || "custom"),
        name: curDef.name || "Fighter Jet",
        category: "VIP",
        silhouette: "business",
        maxPassengers: 1,
        maxCargoKg: 150,
        cruiseSpeedKts: speed,
        maxRangeNm: 2200,
        serviceCeilingFt: 5e4,
        requiredRankTier: 3
      };
    }
    if (liveMass > 15e4) {
      return {
        id: String(curId || "custom"),
        name: curDef.name || "Heavy Transport",
        category: "Cargo",
        silhouette: "heavy",
        maxPassengers: 0,
        maxCargoKg: Math.round(liveMass * 0.45),
        cruiseSpeedKts: Math.max(420, vno || 480),
        maxRangeNm: 6500,
        serviceCeilingFt: 43e3,
        requiredRankTier: 3
      };
    } else if (liveMass > 6e4) {
      return {
        id: String(curId || "custom"),
        name: curDef.name || "Wide-body Airliner",
        category: "Airliner",
        silhouette: "airliner",
        maxPassengers: Math.min(450, Math.round(liveMass / 250)),
        maxCargoKg: Math.round(liveMass * 0.25),
        cruiseSpeedKts: Math.max(430, vno || 470),
        maxRangeNm: 5500,
        serviceCeilingFt: 41e3,
        requiredRankTier: 2
      };
    } else if (liveMass > 2e4) {
      return {
        id: String(curId || "custom"),
        name: curDef.name || "Narrow-body Airliner",
        category: "Airliner",
        silhouette: "airliner",
        maxPassengers: Math.min(189, Math.round(liveMass / 220)),
        maxCargoKg: Math.round(liveMass * 0.2),
        cruiseSpeedKts: Math.max(400, vno || 440),
        maxRangeNm: 3200,
        serviceCeilingFt: 39e3,
        requiredRankTier: 2
      };
    } else if (liveMass > 5e3) {
      return {
        id: String(curId || "custom"),
        name: curDef.name || "Regional Aircraft",
        category: "Regional",
        silhouette: "regional",
        maxPassengers: Math.min(70, Math.round(liveMass / 200)),
        maxCargoKg: Math.round(liveMass * 0.18),
        cruiseSpeedKts: Math.max(250, vno || 320),
        maxRangeNm: 1600,
        serviceCeilingFt: 32e3,
        requiredRankTier: 1
      };
    } else {
      return {
        id: String(curId || "custom"),
        name: curDef.name || "General Aviation",
        category: "Bush / GA",
        silhouette: "ga",
        maxPassengers: Math.max(1, Math.min(5, Math.round(liveMass / 400))),
        maxCargoKg: Math.round(liveMass * 0.12),
        cruiseSpeedKts: Math.max(90, vno || 125),
        maxRangeNm: 650,
        serviceCeilingFt: 15e3,
        requiredRankTier: 0
      };
    }
  }
  if (massKg > 15e4) {
    return {
      name: "Super Heavy Transport",
      category: "Cargo",
      silhouette: "heavy",
      maxPassengers: 0,
      maxCargoKg: Math.round(massKg * 0.45),
      cruiseSpeedKts: 480,
      maxRangeNm: 6500,
      serviceCeilingFt: 41e3,
      requiredRankTier: 3
    };
  } else if (massKg > 6e4) {
    return {
      name: "Wide-body Transport",
      category: "Airliner",
      silhouette: "airliner",
      maxPassengers: Math.min(450, Math.round(massKg / 250)),
      maxCargoKg: Math.round(massKg * 0.25),
      cruiseSpeedKts: 470,
      maxRangeNm: 5500,
      serviceCeilingFt: 41e3,
      requiredRankTier: 2
    };
  } else if (massKg > 2e4) {
    return {
      name: "Narrow-body Transport",
      category: "Airliner",
      silhouette: "airliner",
      maxPassengers: Math.min(189, Math.round(massKg / 220)),
      maxCargoKg: Math.round(massKg * 0.2),
      cruiseSpeedKts: 440,
      maxRangeNm: 3e3,
      serviceCeilingFt: 39e3,
      requiredRankTier: 2
    };
  } else if (massKg > 5e3) {
    return {
      name: "Regional Transport",
      category: "Regional",
      silhouette: "regional",
      maxPassengers: Math.min(50, Math.round(massKg / 200)),
      maxCargoKg: Math.round(massKg * 0.18),
      cruiseSpeedKts: 320,
      maxRangeNm: 1500,
      serviceCeilingFt: 3e4,
      requiredRankTier: 1
    };
  }
  return {
    name: "General Aviation Transport",
    category: "Bush / GA",
    silhouette: "ga",
    maxPassengers: 3,
    maxCargoKg: 120,
    cruiseSpeedKts: 120,
    maxRangeNm: 600,
    serviceCeilingFt: 14e3,
    requiredRankTier: 0
  };
}
const log$c = Logger.create("TransportEngine");
function createPRNG(seed) {
  return function() {
    let t = seed += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
class TransportEngine {
  static getCurrentTimeSlot() {
    const now = Date.now();
    return Math.floor(now / 18e5);
  }
  static getDynamicAircraftForCategory(category, prng) {
    const options2 = {
      Airliner: [
        { aircraftId: "2", model: "Boeing 737-800", silhouette: "airliner" },
        { aircraftId: "3", model: "Airbus A320neo", silhouette: "airliner" },
        { aircraftId: "24", model: "Boeing 777-200ER", silhouette: "heavy" },
        { aircraftId: "252", model: "Airbus A380-800", silhouette: "heavy" }
      ],
      Regional: [
        { aircraftId: "2", model: "Boeing 737-800", silhouette: "airliner" },
        { aircraftId: "3", model: "Airbus A320neo", silhouette: "airliner" },
        { aircraftId: "12", model: "Bombardier CRJ-700", silhouette: "regional" },
        { aircraftId: "107", model: "Embraer E190", silhouette: "regional" }
      ],
      "Bush / GA": [
        { aircraftId: "1", model: "Cessna 172 Skyhawk", silhouette: "ga" },
        { aircraftId: "8", model: "de Havilland DHC-6 Twin Otter", silhouette: "turboprop" },
        { aircraftId: "5", model: "Embraer Phenom 100", silhouette: "business" }
      ],
      Cargo: [
        { aircraftId: "24", model: "Boeing 777-200ER Freighter", silhouette: "heavy" },
        { aircraftId: "8", model: "DHC-6 Twin Otter Cargo", silhouette: "turboprop" },
        { aircraftId: "2", model: "Boeing 737-800 BCF", silhouette: "airliner" }
      ],
      VIP: [
        { aircraftId: "5", model: "Embraer Phenom 100 VIP", silhouette: "business" },
        { aircraftId: "12", model: "Bombardier CRJ Corporate", silhouette: "regional" },
        { aircraftId: "3", model: "Airbus ACJ320 Prestige", silhouette: "airliner" }
      ]
    };
    const pool = options2[category] || options2["Regional"];
    const idx = Math.floor(prng() * pool.length);
    return pool[idx];
  }
  static generate30MinDeterministicOperations(originLat, originLon, aircraftMassKg = 2500, _aircraftId, forceSeed) {
    var _a, _b;
    const timeSlot = this.getCurrentTimeSlot();
    const geofs = unsafeWindow.geofs;
    const lla = originLat !== void 0 && originLon !== void 0 ? [originLat, originLon] : ((_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation) || [41.2753, 28.7519];
    const departure = findNearestAirport(lla[0], lla[1]);
    const seedBase = forceSeed !== void 0 ? forceSeed : timeSlot * 1000003;
    const seed = Math.abs(
      (seedBase ^ Math.round(departure.lat * 1e3) * 73856093 ^ Math.round(departure.lon * 1e3) * 19349663 ^ Math.round(aircraftMassKg) * 83492791) >>> 0
    );
    const prng = createPRNG(seed);
    const allRunways = getGeoFSRunways();
    const rates = MarketEngine.getCurrentRates();
    const categories = [
      "Airliner",
      "Regional",
      "Bush / GA",
      "Cargo",
      "VIP",
      "Airliner",
      "Cargo",
      "Regional",
      "Bush / GA",
      "VIP",
      "Airliner",
      "Regional"
    ];
    const missions = [];
    const destUsageCount = /* @__PURE__ */ new Map();
    const validDestinations = allRunways.filter(
      (rw) => rw.icao !== departure.icao && calculateDistanceNm(departure.lat, departure.lon, rw.lat, rw.lon) > 2
    );
    for (let i = 0; i < categories.length; i++) {
      const cat = categories[i];
      const aircraft = this.getDynamicAircraftForCategory(cat, prng);
      const preset = getAircraftTransportPreset(aircraft.aircraftId, void 0, aircraftMassKg);
      const cruiseSpeedKts = preset.cruiseSpeedKts;
      const maxRangeNm = preset.maxRangeNm;
      const minDist = Math.max(15, Math.round(maxRangeNm * 0.05));
      const maxDist = Math.max(minDist + 20, Math.min(Math.round(maxRangeNm * 0.75), 4500));
      const candidates = validDestinations.filter((rw) => {
        const d = calculateDistanceNm(departure.lat, departure.lon, rw.lat, rw.lon);
        const count = destUsageCount.get(rw.icao) || 0;
        return d >= minDist && d <= maxDist && count < 2;
      });
      const zeroOfferCandidates = candidates.filter((rw) => (destUsageCount.get(rw.icao) || 0) === 0);
      const chosenPool = zeroOfferCandidates.length > 0 && prng() > 0.2 ? zeroOfferCandidates : candidates.length > 0 ? candidates : validDestinations;
      let destAirport;
      if (chosenPool.length > 0) {
        const destIdx = Math.floor(prng() * chosenPool.length);
        destAirport = chosenPool[destIdx];
      } else {
        const headingRad = (departure.heading || 270) * Math.PI / 180;
        const targetDistNm = Math.min(35, maxDist);
        const distDeg = targetDistNm / 60;
        const dLat = departure.lat + distDeg * Math.cos(headingRad);
        const dLon = departure.lon + distDeg * Math.sin(headingRad);
        destAirport = {
          icao: "AP-DEST",
          name: "Enroute Sector Runway",
          lat: dLat,
          lon: dLon,
          elevationFt: departure.elevationFt,
          runwayHeading: departure.runwayHeading
        };
      }
      destUsageCount.set(destAirport.icao, (destUsageCount.get(destAirport.icao) || 0) + 1);
      const fixedDistanceNm = calculateDistanceNm(
        departure.lat,
        departure.lon,
        destAirport.lat,
        destAirport.lon
      );
      const initialBearingDeg = calculateBearingDeg(
        departure.lat,
        departure.lon,
        destAirport.lat,
        destAirport.lon
      );
      const initialBearingFormatted = formatBearingWithCompass(initialBearingDeg);
      const forcePax = preset.maxCargoKg === 0;
      const forceCargo = preset.maxPassengers === 0;
      const isPax = forcePax ? true : forceCargo ? false : cat === "Airliner" || cat === "VIP" || cat === "Regional" && i % 2 === 0 || cat === "Bush / GA" && i % 2 === 0;
      let payload;
      if (isPax) {
        const maxP = Math.max(1, preset.maxPassengers);
        const pax = Math.max(1, Math.min(maxP, Math.round(maxP * (0.35 + prng() * 0.65))));
        payload = {
          type: "passenger",
          amount: pax,
          maxCapacity: maxP
        };
      } else {
        const maxC = Math.max(25, preset.maxCargoKg);
        const kg = Math.max(25, Math.min(maxC, Math.round(maxC * (0.35 + prng() * 0.65))));
        payload = {
          type: "cargo",
          amount: kg,
          maxCapacity: maxC
        };
      }
      const financialPlan = FinancialEngine.calculateFixedContractRevenue(fixedDistanceNm, payload, rates);
      const expectedDurationMs = Math.round(fixedDistanceNm / cruiseSpeedKts * 36e5);
      const timeLimitMs = Math.round(expectedDurationMs * 2.2 + 3e5);
      const fuelRequiredPercent = Math.min(
        100,
        Math.max(20, Math.round(fixedDistanceNm / Math.max(50, maxRangeNm) * 100 * 1.25))
      );
      missions.push({
        id: `dyn_${timeSlot}_${departure.icao}_${destAirport.icao}_${i}`,
        category: cat,
        aircraftId: aircraft.aircraftId,
        aircraftModel: aircraft.model,
        silhouette: preset.silhouette || aircraft.silhouette,
        originIcao: departure.icao,
        originAirport: departure,
        destinationIcao: destAirport.icao,
        destinationAirport: destAirport,
        fixedDistanceNm,
        initialBearingDeg,
        initialBearingFormatted,
        payload,
        grossRevenue: financialPlan.grossRevenue,
        ratePerUnitNm: financialPlan.ratePerUnitNm,
        baseHandlingFee: financialPlan.baseHandlingFee,
        expectedDurationMs,
        timeLimitMs,
        fuelRequiredPercent,
        recommendedAircraft: aircraft.model,
        isAccepted: false,
        timeSlotIndex: timeSlot,
        cumulativeFlownNm: 0
      });
    }
    log$c.info(
      `Generated ${missions.length} dynamic missions originating from real GeoFS runway ${departure.icao}`
    );
    return missions;
  }
  static getPayloadDescription(payload) {
    if (payload.type === "passenger") {
      return `${payload.amount} Passengers (${payload.amount * 80} kg)`;
    } else {
      return `${payload.amount.toLocaleString()} kg Air Cargo (${(payload.amount * 2.20462).toFixed(0)} lbs)`;
    }
  }
  static getAircraftPreset(aircraftId, massKg) {
    return getAircraftTransportPreset(aircraftId, void 0, massKg);
  }
}
const log$b = Logger.create("SafeFlightLauncher");
class SafeFlightLauncher {
  /**
   * Safely loads aircraft, positions it on runway threshold, engages brakes,
   * refuels and resets Cesium camera so it never freezes or desyncs.
   */
  static async launchFlight(options2) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i;
    const geofs = unsafeWindow.geofs;
    if (!geofs) {
      Notify.errorNow("GeoFS engine is not available");
      return false;
    }
    try {
      const targetAcId = Number(options2.aircraftId);
      if (!Number.isFinite(targetAcId) || targetAcId <= 0) {
        throw new Error(`Invalid aircraft ID "${options2.aircraftId}".`);
      }
      const currentInst = (_a = geofs.aircraft) == null ? void 0 : _a.instance;
      const currentId = Number(currentInst == null ? void 0 : currentInst.id);
      log$b.info(`Launching flight: targetAcId=${targetAcId}, currentId=${currentId}, airport=${options2.originAirport.icao}`);
      setGeoFSPaused(geofs, false);
      let loadRequest;
      if (currentId !== targetAcId) {
        Notify.infoNow("Loading aircraft model...");
        if (typeof geofs.setAircraft === "function") {
          loadRequest = geofs.setAircraft(targetAcId);
        } else if (typeof ((_b = geofs.aircraft) == null ? void 0 : _b.loadAircraft) === "function") {
          loadRequest = geofs.aircraft.loadAircraft(targetAcId);
        } else if (typeof (currentInst == null ? void 0 : currentInst.change) === "function") {
          loadRequest = currentInst.change(targetAcId);
        } else {
          throw new Error("This GeoFS build does not expose a supported aircraft loader.");
        }
        if (loadRequest === false) {
          throw new Error(`GeoFS rejected aircraft ${targetAcId}.`);
        }
      }
      const aircraftReady = await this.waitForAircraftReady(targetAcId, 15e3, loadRequest);
      if (!aircraftReady) {
        throw new Error(`Aircraft ${targetAcId} did not finish loading in time.`);
      }
      FuelEngine.refuel(options2.fuelPercent);
      const dep = options2.originAirport;
      let heading = dep.heading !== void 0 ? dep.heading : 270;
      let elevMeters = Number(dep.elevationFt || 0) / 3.28084;
      let placeCoord = [dep.lat, dep.lon, elevMeters + 1.2];
      if (typeof ((_c = geofs.runways) == null ? void 0 : _c.getNearestRunway) === "function") {
        try {
          const rw = geofs.runways.getNearestRunway([dep.lat, dep.lon, 0]);
          if (rw) {
            const loc = rw.threshold || rw.location;
            if (loc && Array.isArray(loc) && loc.length >= 2) {
              const rElev = Number(rw.elevation || (loc.length > 2 ? loc[2] : 0) || 0);
              placeCoord = [Number(loc[0]), Number(loc[1]), rElev + 1.2];
            }
            if (typeof rw.heading === "number") heading = rw.heading;
          }
        } catch (e) {
        }
      }
      await new Promise((r) => setTimeout(r, 200));
      const newInst = (_d = geofs.aircraft) == null ? void 0 : _d.instance;
      if (!newInst) {
        throw new Error("GeoFS has no active aircraft after the load step.");
      }
      if (Number(newInst.id) !== targetAcId) {
        throw new Error(`GeoFS loaded aircraft ${newInst.id}, expected ${targetAcId}.`);
      }
      const orientationVec = [heading, 0, 0];
      if (typeof newInst.place === "function") {
        await Promise.resolve(newInst.place(placeCoord, orientationVec));
      } else if (typeof geofs.flyTo === "function") {
        await Promise.resolve(geofs.flyTo([placeCoord[0], placeCoord[1], placeCoord[2], heading]));
      } else {
        throw new Error("This GeoFS build does not expose a supported aircraft positioning method.");
      }
      if (geofs.camera) {
        try {
          if (typeof geofs.camera.setTarget === "function") {
            geofs.camera.setTarget(newInst);
          }
          if (typeof geofs.camera.setCurrentView === "function") {
            geofs.camera.setCurrentView(0);
          }
          if (typeof geofs.camera.reset === "function") {
            geofs.camera.reset();
          }
          if (typeof geofs.camera.update === "function") {
            geofs.camera.update(0);
          }
        } catch (camErr) {
          log$b.warn("Camera reset warning:", camErr);
        }
      }
      if ((_g = (_f = (_e = geofs.api) == null ? void 0 : _e.viewer) == null ? void 0 : _f.scene) == null ? void 0 : _g.requestRender) {
        try {
          geofs.api.viewer.scene.requestRender();
        } catch (_) {
        }
      }
      const controls = unsafeWindow.controls || newInst.controls;
      if (controls) {
        controls.throttle = 0;
        controls.brakes = 1;
        controls.parkingBrakes = 1;
        controls.airbrakes = 0;
        controls.pitch = 0;
        controls.roll = 0;
        controls.yaw = 0;
      }
      if (newInst.rigidBody && typeof newInst.rigidBody.setLinearVelocity === "function") {
        const Cesium = unsafeWindow.Cesium;
        if (Cesium == null ? void 0 : Cesium.Cartesian3) {
          newInst.rigidBody.setLinearVelocity(new Cesium.Cartesian3(0, 0, 0));
        }
      }
      setGeoFSPaused(geofs, false);
      log$b.info("Flight successfully launched on runway threshold");
      (_h = options2.onSuccess) == null ? void 0 : _h.call(options2);
      return true;
    } catch (err) {
      log$b.error("Failed to safely launch flight:", err);
      (_i = options2.onError) == null ? void 0 : _i.call(options2, err);
      Notify.errorNow("Failed to start flight: " + String(err));
      return false;
    }
  }
  static waitForAircraftReady(targetId, timeoutMs, loadRequest) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      let settled = false;
      let checkInterval = null;
      let timeoutTimer = null;
      const finish = (ready, error) => {
        if (settled) return;
        settled = true;
        if (checkInterval !== null) window.clearInterval(checkInterval);
        if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
        if (error !== void 0) reject(error);
        else resolve(ready);
      };
      const check = () => {
        var _a, _b, _c, _d;
        const geofs = unsafeWindow.geofs;
        const instance = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
        if (typeof ((_d = (_c = (_b = geofs == null ? void 0 : geofs.api) == null ? void 0 : _b.viewer) == null ? void 0 : _c.scene) == null ? void 0 : _d.requestRender) === "function") {
          try {
            geofs.api.viewer.scene.requestRender();
          } catch (_) {
          }
        }
        const hasPosition = Array.isArray(instance == null ? void 0 : instance.llaLocation) && instance.llaLocation.length >= 3;
        const hasPhysicsAndModel = Boolean(
          (instance == null ? void 0 : instance.rigidBody) && (instance.object3d || instance.models)
        );
        if (instance && Number(instance.id) === targetId && hasPosition && hasPhysicsAndModel) {
          finish(true);
          return;
        }
        if (Date.now() - startTime >= timeoutMs) {
          log$b.warn(
            `Aircraft loading timed out after ${timeoutMs}ms; aborting runway dispatch.`
          );
          finish(false);
        }
      };
      if (loadRequest && typeof loadRequest.then === "function") {
        Promise.resolve(loadRequest).catch((error) => {
          log$b.warn("GeoFS rejected the aircraft load request.", error);
          finish(false, error);
        });
      }
      checkInterval = window.setInterval(check, 100);
      timeoutTimer = window.setTimeout(() => check(), timeoutMs);
      check();
    });
  }
}
var _tmpl$$9 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[999999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn font-sans select-none"><div class="relative w-full max-w-6xl h-[90vh] bg-gray-900 border border-gray-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-gray-100"><div class="flex items-center justify-between px-6 py-4 bg-gray-800/90 border-b border-gray-700/80"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-xl shadow-lg shadow-emerald-900/40">✈️</div><div><div class="flex items-center gap-2"><h2 class="text-lg font-black tracking-wide text-white">Commercial Flight Dispatch Board</h2><span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-900/60 text-emerald-400 border border-emerald-700/50">Live Operations</span></div><p class="text-xs text-gray-400">Procedural transport contracts originating from real GeoFS airfields</p></div></div><div class="flex items-center gap-4"><div class="w-48 bg-gray-900/60 px-3 py-1.5 rounded-lg border border-gray-700/60"></div><button class="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-all active:scale-95 disabled:opacity-50"title="Request new commercial flight contracts"><span>🔄</span><span>Refresh</span></button><button class="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white border border-gray-700 transition-colors"title="Close Board">✕</button></div></div><div class="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-gray-800/40 border-b border-gray-700/50"><div class="flex items-center gap-1.5 overflow-x-auto py-1"></div><div class="flex items-center gap-3"><div class="relative w-64"><input type=text placeholder="Search ICAO, airport, aircraft..."class="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-900/90 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"><span class="absolute left-2.5 top-2 text-gray-500 text-xs">🔍</span></div><select class="px-3 py-1.5 text-xs bg-gray-900/90 border border-gray-700 rounded-lg text-gray-200 focus:outline-none focus:border-emerald-500 font-medium"><option value=revenue_desc>Highest Payout ($)</option><option value=dist_asc>Shortest Flight (NM)</option><option value=dist_desc>Longest Flight (NM)</option></select></div></div><div class="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 custom-scrollbar items-start">`), _tmpl$2$6 = /* @__PURE__ */ template(`<div class="flex flex-wrap items-center justify-between gap-3 px-6 py-2.5 bg-emerald-950/40 border-b border-emerald-800/40 text-xs"><div class="flex items-center gap-2"><span class="text-emerald-400 font-bold">Active Aircraft:</span><span class="font-black text-white"></span><span class="px-2 py-0.5 text-[10px] font-bold bg-emerald-900/60 text-emerald-300 rounded border border-emerald-700/50"></span></div><div class="flex flex-wrap items-center gap-4 text-gray-300 text-[11px] font-mono"><span>📏 Range: <b class=text-emerald-400> NM</b></span><span>⚡ Cruise: <b class=text-emerald-400> kts</b></span><span>👥 Max Pax: <b class=text-emerald-400></b></span><span>📦 Max Cargo: <b class=text-emerald-400> kg</b></span><span>☁️ Ceiling: <b class=text-emerald-400> ft`), _tmpl$3$6 = /* @__PURE__ */ template(`<button>`), _tmpl$4$5 = /* @__PURE__ */ template(`<span class=animate-spin>🔄`), _tmpl$5$5 = /* @__PURE__ */ template(`<span>Configuring Aircraft & Runway...`), _tmpl$6$5 = /* @__PURE__ */ template(`<div class="flex flex-col justify-between bg-gray-800/80 hover:bg-gray-800 border border-gray-700/70 hover:border-emerald-500/60 rounded-xl p-4 transition-all duration-200 shadow-lg hover:shadow-xl hover:shadow-black/50 group min-w-0 min-h-[420px]"><div><div class="flex items-center justify-between pb-2 mb-3 border-b border-gray-700/50"><span class="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-gray-700/70 text-gray-300"></span><div class=text-right><div class="text-base font-black text-emerald-400 font-mono tracking-tight">$</div><div class="text-[9px] text-gray-400">Fixed Contract Payout</div></div></div><div class="bg-gray-900/70 p-3 rounded-lg border border-gray-700/40 mb-3 space-y-2 overflow-hidden"><div class="flex items-center justify-between gap-2"><div class="min-w-0 flex-1"><div class="text-sm font-black text-white font-mono"></div><div class="text-[10px] text-gray-300 font-medium truncate"></div><div class="text-[9px] text-gray-500 truncate"></div></div><div class="flex flex-col items-center px-2 shrink-0"><span class="text-[10px] font-bold text-gray-400 font-mono whitespace-nowrap"> NM</span><div class="w-14 h-0.5 bg-gradient-to-r from-emerald-500/30 via-emerald-400 to-emerald-500/30 my-1 relative"><span class="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[10px]">✈️</span></div><span class="text-[9px] text-emerald-400 font-mono font-bold whitespace-nowrap"></span></div><div class="text-right min-w-0 flex-1"><div class="text-sm font-black text-white font-mono"></div><div class="text-[10px] text-gray-300 font-medium truncate"></div><div class="text-[9px] text-gray-500 truncate"></div></div></div></div><div class="grid grid-cols-2 gap-2 text-xs mb-3"><div class="bg-gray-900/50 p-2 rounded border border-gray-700/30 min-w-0"><div class="text-[9px] text-gray-400 uppercase font-semibold">Assigned Aircraft</div><div class="font-bold text-gray-200 truncate flex items-center gap-1 mt-0.5 min-w-0"><span class=shrink-0></span><span class=truncate></span></div></div><div class="bg-gray-900/50 p-2 rounded border border-gray-700/30 min-w-0"><div class="text-[9px] text-gray-400 uppercase font-semibold">Manifest Payload</div><div class="font-bold text-amber-400 flex items-center gap-1 mt-0.5 min-w-0"><span class=shrink-0></span><span class=truncate></span></div></div></div><div class="flex items-center justify-between text-[10px] text-gray-400 bg-gray-900/30 px-2 py-1 rounded"><span>⏱️ Est. Time: <!> min</span><span>⛽ Min. Fuel: <!>%</span><span>⚓ Dep. Fee: $</span></div></div><div class="mt-auto pt-3 border-t border-gray-700/40 shrink-0 w-full"><button>`), _tmpl$7$5 = /* @__PURE__ */ template(`<span class="text-amber-400 font-bold flex items-center gap-1"><span>⚠️</span><span>`), _tmpl$8$5 = /* @__PURE__ */ template(`<div class="mt-2 flex items-center justify-between text-[10px] px-2 py-1 rounded bg-gray-900/60 border border-gray-700/40"><span class="text-[9px] text-gray-400">`), _tmpl$9$4 = /* @__PURE__ */ template(`<span class="text-emerald-400 font-bold flex items-center gap-1"><span>✅</span><span>Compatible with Active Aircraft`), _tmpl$10$3 = /* @__PURE__ */ template(`<span>🛫`), _tmpl$11$3 = /* @__PURE__ */ template(`<span>Accept & Spawn On Runway`);
const ScenariosModal = (props) => {
  const [missionPool, setMissionPool] = createSignal([]);
  const [selectedCategory, setSelectedCategory] = createSignal("All");
  const [searchTerm, setSearchTerm] = createSignal("");
  const [sortBy, setSortBy] = createSignal("revenue_desc");
  const [loadingMissionId, setLoadingMissionId] = createSignal(null);
  const [hasActiveMission, setHasActiveMission] = createSignal(false);
  const [maxDistanceFilter, setMaxDistanceFilter] = createSignal(1200);
  const [isRefreshing, setIsRefreshing] = createSignal(false);
  const [currentAircraftPreset, setCurrentAircraftPreset] = createSignal(null);
  const [currentAircraftName, setCurrentAircraftName] = createSignal("");
  const categories = ["All", "Airliner", "Regional", "Bush / GA", "Cargo", "VIP"];
  const checkActiveMission = async () => {
    const active = await Storage.get("career_current_mission");
    setHasActiveMission(!!active);
  };
  const loadCurrentPool = (forceSeed) => {
    var _a, _b, _c;
    const geofs = unsafeWindow.geofs;
    const ac = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
    const lla = (ac == null ? void 0 : ac.llaLocation) || [41.2753, 28.7519];
    const mass = ((_b = ac == null ? void 0 : ac.rigidBody) == null ? void 0 : _b.mass) || 2500;
    const acId = (ac == null ? void 0 : ac.id) || "1";
    const preset = TransportEngine.getAircraftPreset(acId, mass);
    setCurrentAircraftPreset(preset);
    setCurrentAircraftName(((_c = ac == null ? void 0 : ac.definition) == null ? void 0 : _c.name) || preset.name);
    const pool = TransportEngine.generate30MinDeterministicOperations(lla[0], lla[1], mass, acId, forceSeed);
    setMissionPool(pool);
  };
  loadCurrentPool();
  const handleManualRefresh = () => {
    setIsRefreshing(true);
    loadCurrentPool(Date.now());
    Notify.successNow("Contract offerings successfully refreshed!");
    setTimeout(() => setIsRefreshing(false), 400);
  };
  onMount(() => {
    setGeoFSPaused(unsafeWindow.geofs, true);
    checkActiveMission();
    loadCurrentPool();
  });
  onCleanup(() => {
    setGeoFSPaused(unsafeWindow.geofs, false);
  });
  const filteredMissions = () => {
    let list = [...missionPool()];
    list = list.filter((m) => m.fixedDistanceNm <= maxDistanceFilter());
    if (selectedCategory() !== "All") {
      list = list.filter((m) => m.category === selectedCategory());
    }
    const q = searchTerm().trim().toLowerCase();
    if (q) {
      list = list.filter((m) => {
        const orig = formatAirportDisplay(m.originAirport);
        const dest = formatAirportDisplay(m.destinationAirport);
        return m.originIcao.toLowerCase().includes(q) || m.destinationIcao.toLowerCase().includes(q) || orig.mainTitle.toLowerCase().includes(q) || orig.subDetail.toLowerCase().includes(q) || dest.mainTitle.toLowerCase().includes(q) || dest.subDetail.toLowerCase().includes(q) || m.aircraftModel.toLowerCase().includes(q);
      });
    }
    if (sortBy() === "revenue_desc") {
      list.sort((a, b) => b.grossRevenue - a.grossRevenue);
    } else if (sortBy() === "dist_asc") {
      list.sort((a, b) => a.fixedDistanceNm - b.fixedDistanceNm);
    } else if (sortBy() === "dist_desc") {
      list.sort((a, b) => b.fixedDistanceNm - a.fixedDistanceNm);
    }
    return list;
  };
  const handleLaunchMission = async (mission) => {
    if (hasActiveMission()) {
      Notify.errorNow("You have an active contract. Complete or abort it first!");
      return;
    }
    setLoadingMissionId(mission.id);
    const success = await SafeFlightLauncher.launchFlight({
      aircraftId: mission.aircraftId,
      originAirport: mission.originAirport,
      fuelPercent: mission.fuelRequiredPercent,
      onSuccess: async () => {
        const acceptedMission = {
          ...mission,
          isAccepted: true,
          acceptedAt: Date.now()
        };
        const careerModule2 = unsafeWindow.__efiCareerModule;
        if (careerModule2) {
          careerModule2.currentMission = acceptedMission;
          careerModule2.saveData();
        }
        await Storage.write("career_current_mission", acceptedMission);
        Notify.success(`Contract Accepted! Fly to ${mission.destinationIcao}. Reward: $${mission.grossRevenue.toLocaleString()}`, "Dispatch");
        if (props.onMissionSelected) {
          props.onMissionSelected(acceptedMission);
        }
        props.onClose();
      },
      onError: () => {
        setLoadingMissionId(null);
      }
    });
    if (!success) {
      setLoadingMissionId(null);
    }
  };
  const getSilhouetteIcon = (sil) => {
    switch (sil) {
      case "heavy":
        return "✈️";
      case "business":
        return "🛩️";
      case "turboprop":
        return "🛫";
      case "ga":
        return "🛩️";
      default:
        return "✈️";
    }
  };
  return (() => {
    var _el$ = _tmpl$$9(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling, _el$6 = _el$5.firstChild, _el$7 = _el$6.nextSibling, _el$8 = _el$7.firstChild, _el$9 = _el$7.nextSibling, _el$10 = _el$3.nextSibling, _el$11 = _el$10.firstChild, _el$12 = _el$11.nextSibling, _el$13 = _el$12.firstChild, _el$14 = _el$13.firstChild, _el$15 = _el$13.nextSibling, _el$16 = _el$10.nextSibling;
    insert(_el$6, createComponent(Input, {
      type: "range",
      name: "max_distance_slider",
      min: 30,
      max: 2e3,
      step: 25,
      unit: "NM",
      label: "Max Range",
      get value() {
        return maxDistanceFilter();
      },
      onChange: (v) => setMaxDistanceFilter(v),
      notifyMode: "none"
    }));
    _el$7.$$click = handleManualRefresh;
    addEventListener(_el$9, "click", props.onClose, true);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentAircraftPreset();
      },
      children: (preset) => (() => {
        var _el$17 = _tmpl$2$6(), _el$18 = _el$17.firstChild, _el$19 = _el$18.firstChild, _el$20 = _el$19.nextSibling, _el$21 = _el$20.nextSibling, _el$22 = _el$18.nextSibling, _el$23 = _el$22.firstChild, _el$24 = _el$23.firstChild, _el$25 = _el$24.nextSibling, _el$26 = _el$25.firstChild, _el$27 = _el$23.nextSibling, _el$28 = _el$27.firstChild, _el$29 = _el$28.nextSibling, _el$30 = _el$29.firstChild, _el$31 = _el$27.nextSibling, _el$32 = _el$31.firstChild, _el$33 = _el$32.nextSibling, _el$34 = _el$31.nextSibling, _el$35 = _el$34.firstChild, _el$36 = _el$35.nextSibling, _el$37 = _el$36.firstChild, _el$38 = _el$34.nextSibling, _el$39 = _el$38.firstChild, _el$40 = _el$39.nextSibling, _el$41 = _el$40.firstChild;
        insert(_el$20, currentAircraftName);
        insert(_el$21, () => preset().category);
        insert(_el$25, () => preset().maxRangeNm, _el$26);
        insert(_el$29, () => preset().cruiseSpeedKts, _el$30);
        insert(_el$33, () => preset().maxPassengers);
        insert(_el$36, () => preset().maxCargoKg.toLocaleString(), _el$37);
        insert(_el$40, () => preset().serviceCeilingFt.toLocaleString(), _el$41);
        return _el$17;
      })()
    }), _el$10);
    insert(_el$11, createComponent(For, {
      each: categories,
      children: (cat) => (() => {
        var _el$42 = _tmpl$3$6();
        _el$42.$$click = () => setSelectedCategory(cat);
        insert(_el$42, cat);
        createRenderEffect(() => className(_el$42, `px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${selectedCategory() === cat ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50" : "bg-gray-800/80 text-gray-300 hover:bg-gray-700 hover:text-white border border-gray-700/40"}`));
        return _el$42;
      })()
    }));
    _el$14.addEventListener("keypress", (e) => e.stopPropagation());
    _el$14.$$keyup = (e) => e.stopPropagation();
    _el$14.$$keydown = (e) => e.stopPropagation();
    _el$14.$$input = (e) => setSearchTerm(e.currentTarget.value);
    _el$15.$$keyup = (e) => e.stopPropagation();
    _el$15.$$keydown = (e) => e.stopPropagation();
    _el$15.addEventListener("change", (e) => setSortBy(e.currentTarget.value));
    insert(_el$16, createComponent(For, {
      get each() {
        return filteredMissions();
      },
      children: (mission) => {
        const orig = formatAirportDisplay(mission.originAirport);
        const dest = formatAirportDisplay(mission.destinationAirport);
        const isPax = mission.payload.type === "passenger";
        return (() => {
          var _el$43 = _tmpl$6$5(), _el$44 = _el$43.firstChild, _el$45 = _el$44.firstChild, _el$46 = _el$45.firstChild, _el$47 = _el$46.nextSibling, _el$48 = _el$47.firstChild;
          _el$48.firstChild;
          var _el$50 = _el$45.nextSibling, _el$51 = _el$50.firstChild, _el$52 = _el$51.firstChild, _el$53 = _el$52.firstChild, _el$54 = _el$53.nextSibling, _el$55 = _el$54.nextSibling, _el$56 = _el$52.nextSibling, _el$57 = _el$56.firstChild, _el$58 = _el$57.firstChild, _el$59 = _el$57.nextSibling, _el$60 = _el$59.nextSibling, _el$61 = _el$56.nextSibling, _el$62 = _el$61.firstChild, _el$63 = _el$62.nextSibling, _el$64 = _el$63.nextSibling, _el$65 = _el$50.nextSibling, _el$66 = _el$65.firstChild, _el$67 = _el$66.firstChild, _el$68 = _el$67.nextSibling, _el$69 = _el$68.firstChild, _el$70 = _el$69.nextSibling, _el$71 = _el$66.nextSibling, _el$72 = _el$71.firstChild, _el$73 = _el$72.nextSibling, _el$74 = _el$73.firstChild, _el$75 = _el$74.nextSibling, _el$76 = _el$65.nextSibling, _el$77 = _el$76.firstChild, _el$78 = _el$77.firstChild, _el$80 = _el$78.nextSibling;
          _el$80.nextSibling;
          var _el$81 = _el$77.nextSibling, _el$82 = _el$81.firstChild, _el$84 = _el$82.nextSibling;
          _el$84.nextSibling;
          var _el$85 = _el$81.nextSibling;
          _el$85.firstChild;
          var _el$87 = _el$44.nextSibling, _el$88 = _el$87.firstChild;
          insert(_el$46, () => mission.category);
          insert(_el$48, () => mission.grossRevenue.toLocaleString(), null);
          insert(_el$53, () => mission.originIcao);
          insert(_el$54, () => orig.mainTitle);
          insert(_el$55, () => orig.subDetail);
          insert(_el$57, () => mission.fixedDistanceNm, _el$58);
          insert(_el$60, () => mission.initialBearingFormatted);
          insert(_el$62, () => mission.destinationIcao);
          insert(_el$63, () => dest.mainTitle);
          insert(_el$64, () => dest.subDetail);
          insert(_el$69, () => getSilhouetteIcon(mission.silhouette));
          insert(_el$70, () => mission.aircraftModel);
          insert(_el$74, isPax ? "👥" : "📦");
          insert(_el$75, () => isPax ? `${mission.payload.amount} Passengers` : `${mission.payload.amount.toLocaleString()} kg Cargo`);
          insert(_el$77, () => Math.round(mission.expectedDurationMs / 6e4), _el$80);
          insert(_el$81, () => mission.fuelRequiredPercent, _el$84);
          insert(_el$85, () => mission.baseHandlingFee, null);
          insert(_el$44, () => {
            const curPreset = currentAircraftPreset();
            const exceedsRange = curPreset ? mission.fixedDistanceNm > curPreset.maxRangeNm : false;
            const exceedsPayload = curPreset ? isPax ? mission.payload.amount > curPreset.maxPassengers : mission.payload.amount > curPreset.maxCargoKg : false;
            return (() => {
              var _el$91 = _tmpl$8$5(), _el$95 = _el$91.firstChild;
              insert(_el$91, createComponent(Show, {
                when: exceedsRange || exceedsPayload,
                get fallback() {
                  return _tmpl$9$4();
                },
                get children() {
                  var _el$92 = _tmpl$7$5(), _el$93 = _el$92.firstChild, _el$94 = _el$93.nextSibling;
                  insert(_el$94, () => exceedsRange && exceedsPayload ? "Exceeds Range & Payload" : exceedsRange ? `Exceeds Range (${mission.fixedDistanceNm} > ${curPreset == null ? void 0 : curPreset.maxRangeNm} NM)` : "Exceeds Payload Capacity");
                  return _el$92;
                }
              }), _el$95);
              insert(_el$95, () => {
                var _a, _b, _c;
                return mission.aircraftId === String((_c = (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance) == null ? void 0 : _c.id) ? "Current Model" : "Auto-swaps on spawn";
              });
              return _el$91;
            })();
          }, null);
          _el$88.$$click = () => handleLaunchMission(mission);
          insert(_el$88, createComponent(Show, {
            get when() {
              return loadingMissionId() === mission.id;
            },
            get fallback() {
              return [_tmpl$10$3(), _tmpl$11$3()];
            },
            get children() {
              return [_tmpl$4$5(), _tmpl$5$5()];
            }
          }));
          createRenderEffect((_p$) => {
            var _v$3 = orig.mainTitle, _v$4 = orig.subDetail, _v$5 = dest.mainTitle, _v$6 = dest.subDetail, _v$7 = mission.aircraftModel, _v$8 = loadingMissionId() !== null || hasActiveMission(), _v$9 = `w-full py-2.5 px-4 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md ${hasActiveMission() ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-emerald-900/50 active:scale-[0.98]"}`;
            _v$3 !== _p$.e && setAttribute(_el$54, "title", _p$.e = _v$3);
            _v$4 !== _p$.t && setAttribute(_el$55, "title", _p$.t = _v$4);
            _v$5 !== _p$.a && setAttribute(_el$63, "title", _p$.a = _v$5);
            _v$6 !== _p$.o && setAttribute(_el$64, "title", _p$.o = _v$6);
            _v$7 !== _p$.i && setAttribute(_el$68, "title", _p$.i = _v$7);
            _v$8 !== _p$.n && (_el$88.disabled = _p$.n = _v$8);
            _v$9 !== _p$.s && className(_el$88, _p$.s = _v$9);
            return _p$;
          }, {
            e: void 0,
            t: void 0,
            a: void 0,
            o: void 0,
            i: void 0,
            n: void 0,
            s: void 0
          });
          return _el$43;
        })();
      }
    }));
    createRenderEffect((_p$) => {
      var _v$ = isRefreshing(), _v$2 = isRefreshing() ? "animate-spin" : "";
      _v$ !== _p$.e && (_el$7.disabled = _p$.e = _v$);
      _v$2 !== _p$.t && className(_el$8, _p$.t = _v$2);
      return _p$;
    }, {
      e: void 0,
      t: void 0
    });
    createRenderEffect(() => _el$14.value = searchTerm());
    createRenderEffect(() => _el$15.value = sortBy());
    return _el$;
  })();
};
delegateEvents(["click", "input", "keydown", "keyup"]);
const log$a = Logger.create("CustomScenarioEngine");
const STORAGE_KEY = "career_custom_scenarios";
class CustomScenarioEngine {
  static async getSavedScenarios() {
    try {
      const saved = await Storage.get(STORAGE_KEY);
      if (Array.isArray(saved)) return saved;
      return [];
    } catch (e) {
      log$a.error("Failed to load custom scenarios:", e);
      return [];
    }
  }
  static async saveScenario(scenario) {
    try {
      const list = await this.getSavedScenarios();
      const existingIdx = list.findIndex((s) => s.id === scenario.id);
      if (existingIdx >= 0) {
        list[existingIdx] = scenario;
      } else {
        list.push(scenario);
      }
      await Storage.write(STORAGE_KEY, list);
      log$a.info(`Custom scenario "${scenario.name}" saved successfully`);
    } catch (e) {
      log$a.error("Failed to save custom scenario:", e);
    }
  }
  static async deleteScenario(id) {
    try {
      const list = await this.getSavedScenarios();
      const filtered = list.filter((s) => s.id !== id);
      await Storage.write(STORAGE_KEY, filtered);
      log$a.info(`Custom scenario ${id} deleted`);
    } catch (e) {
      log$a.error("Failed to delete custom scenario:", e);
    }
  }
  /**
   * Converts CustomScenario into a live playable TransportMission and starts it safely!
   */
  static async launchCustomScenario(scenario, onSuccess, onError) {
    const distNm = calculateDistanceNm(
      scenario.originAirport.lat,
      scenario.originAirport.lon,
      scenario.destinationAirport.lat,
      scenario.destinationAirport.lon
    );
    const bearingDeg = calculateBearingDeg(
      scenario.originAirport.lat,
      scenario.originAirport.lon,
      scenario.destinationAirport.lat,
      scenario.destinationAirport.lon
    );
    const mission = {
      id: `custom_${scenario.id}_${Date.now()}`,
      category: scenario.payload.type === "passenger" ? "VIP" : "Cargo",
      aircraftId: String(scenario.aircraftId),
      aircraftModel: scenario.aircraftName,
      silhouette: scenario.payload.type === "passenger" ? "business" : "heavy",
      originIcao: scenario.originAirport.icao,
      originAirport: scenario.originAirport,
      destinationIcao: scenario.destinationAirport.icao,
      destinationAirport: scenario.destinationAirport,
      fixedDistanceNm: distNm,
      initialBearingDeg: bearingDeg,
      initialBearingFormatted: formatBearingWithCompass(bearingDeg),
      payload: scenario.payload,
      grossRevenue: scenario.customReward,
      ratePerUnitNm: 1.5,
      baseHandlingFee: 0,
      expectedDurationMs: Math.round(distNm / 300 * 36e5),
      timeLimitMs: Math.round(distNm / 300 * 36e5 * 2.5),
      fuelRequiredPercent: scenario.fuelPercent,
      recommendedAircraft: scenario.aircraftName,
      isAccepted: true,
      acceptedAt: Date.now(),
      timeSlotIndex: 0
    };
    return await SafeFlightLauncher.launchFlight({
      aircraftId: scenario.aircraftId,
      originAirport: scenario.originAirport,
      fuelPercent: scenario.fuelPercent,
      onSuccess: async () => {
        const careerModule2 = unsafeWindow.__efiCareerModule;
        if (careerModule2) {
          careerModule2.currentMission = mission;
          careerModule2.saveData();
        }
        await Storage.write("career_current_mission", mission);
        onSuccess == null ? void 0 : onSuccess();
      },
      onError
    });
  }
}
var _tmpl$$8 = /* @__PURE__ */ template(`<span>🧭 `), _tmpl$2$5 = /* @__PURE__ */ template(`<span>📏 <!> ft Runway`), _tmpl$3$5 = /* @__PURE__ */ template(`<span>ℹ️ Route distance (<!> NM) utilizes only <!>% of <!>'s max range (<!> NM).`), _tmpl$4$4 = /* @__PURE__ */ template(`<span class=animate-spin>🔄`), _tmpl$5$4 = /* @__PURE__ */ template(`<span>Spawning Aircraft on Runway...`), _tmpl$6$4 = /* @__PURE__ */ template(`<button class="text-[10px] text-gray-400 hover:text-white underline">+ New Blank`), _tmpl$7$4 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[999999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn font-sans select-none text-gray-100"><div class="relative w-full max-w-6xl h-[90vh] bg-gray-900 border border-gray-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden"><div class="flex items-center justify-between px-6 py-4 bg-gray-800/90 border-b border-gray-700/80"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-700 flex items-center justify-center text-xl shadow-lg shadow-indigo-900/40">🛠️</div><div><div class="flex items-center gap-2"><h2 class="text-lg font-black tracking-wide text-white">Custom Flight Scenario Builder</h2><span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-900/60 text-indigo-400 border border-indigo-700/50">Mission Editor</span></div><p class="text-xs text-gray-400">Design, customize, save and launch your own flight contracts & charter operations</p></div></div><button class="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white border border-gray-700 transition-colors">✕</button></div><div class="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden"><div class="lg:col-span-7 p-6 overflow-y-auto custom-scrollbar border-r border-gray-700/60 space-y-4"><div class=space-y-1><label class="text-xs font-bold text-gray-300">Scenario Title</label><input type=text placeholder="e.g. Executive VIP Shuttle, Cargo Haul..."class="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"></div><div class=space-y-1.5><label class="text-xs font-bold text-gray-300">Selected Aircraft Model</label><select class="w-full px-3 py-2 text-xs bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 font-medium"></select><div class="flex flex-wrap items-center justify-between p-2.5 bg-indigo-950/40 rounded-lg border border-indigo-800/40 text-[11px] text-gray-300 font-mono"><span class="font-bold text-indigo-300"></span><span>📏 Range: <b class=text-indigo-400> NM</b></span><span>⚡ Cruise: <b class=text-indigo-400> kts</b></span><span>👥 Max: <b class=text-indigo-400> Pax</b></span><span>📦 Max: <b class=text-indigo-400> kg</b></span></div></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div class="p-3.5 bg-gray-800/60 rounded-xl border border-emerald-500/30 space-y-2.5 shadow-sm"><div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><span class=text-sm>🛫</span><label class="text-xs font-bold text-emerald-400">Departure Airfield</label></div><button type=button class="px-2 py-0.5 text-[10px] bg-emerald-900/40 hover:bg-emerald-800/60 text-emerald-300 border border-emerald-700/50 rounded transition-colors"title="Set to nearest runway from aircraft current position">📍 Use My Location</button></div><div class="p-2.5 bg-gray-900/80 rounded-lg border border-gray-700/60 flex items-start justify-between gap-2"><div class=min-w-0><div class="flex items-center gap-2"><span class="px-2 py-0.5 text-xs font-black font-mono bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/40"></span><span class="text-xs font-bold text-white truncate"></span></div><div class="text-[11px] text-gray-400 mt-1 truncate"></div><div class="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] text-gray-400 font-mono"><span>⛰️ <!> ft</span></div></div></div><div class=relative><input type=text placeholder="Search airfield ICAO, name, or city..."class="w-full px-2.5 py-1.5 pl-7 text-xs bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"><span class="absolute left-2 top-2 text-[10px] text-gray-500">🔍</span></div><select class="w-full px-2.5 py-2 text-xs bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 font-mono"></select></div><div class="p-3.5 bg-gray-800/60 rounded-xl border border-cyan-500/30 space-y-2.5 shadow-sm"><div class="flex items-center justify-between"><div class="flex items-center gap-1.5"><span class=text-sm>🛬</span><label class="text-xs font-bold text-cyan-400">Destination Airfield</label></div><span class="text-[10px] text-cyan-300 font-mono font-bold"> NM Route</span></div><div class="p-2.5 bg-gray-900/80 rounded-lg border border-gray-700/60 flex items-start justify-between gap-2"><div class=min-w-0><div class="flex items-center gap-2"><span class="px-2 py-0.5 text-xs font-black font-mono bg-cyan-500/20 text-cyan-300 rounded border border-cyan-500/40"></span><span class="text-xs font-bold text-white truncate"></span></div><div class="text-[11px] text-gray-400 mt-1 truncate"></div><div class="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] text-gray-400 font-mono"><span class="text-cyan-400 font-bold">📏 <!> NM</span><span>🧭 </span><span>⛰️ <!> ft</span></div></div></div><div class=space-y-1.5><div class=relative><input type=text placeholder="Search destination ICAO, name, or city..."class="w-full px-2.5 py-1.5 pl-7 text-xs bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"><span class="absolute left-2 top-2 text-[10px] text-gray-500">🔍</span></div><div class="flex items-center gap-1 overflow-x-auto pb-1 text-[10px]"><button type=button>All</button><button type=button>&lt; 150 NM</button><button type=button>150 - 600 NM</button><button type=button>&gt; 600 NM</button><button type=button>✓ In Range</button></div></div><select class="w-full px-2.5 py-2 text-xs bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 font-mono"></select></div></div><div class="p-4 bg-gray-800/60 rounded-xl border border-indigo-500/30 space-y-3 shadow-inner"><div class="flex items-center justify-between border-b border-gray-700/60 pb-2.5"><div class="flex items-center gap-2"><span class=text-base>🗺️</span><div><span class="text-xs font-bold text-white block">Flight Route & Performance Analysis</span><span class="text-[10px] text-gray-400"> ➔ </span></div></div><div class=text-right><span class="text-xs text-gray-400 block font-mono">Estimated Duration</span><span class="text-xs font-bold text-indigo-300 font-mono">~<!> min (@ <!> kts)</span></div></div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono"><div class="p-2 bg-gray-900/70 rounded-lg border border-gray-700/50"><span class="text-[10px] text-gray-400 block">Route Distance</span><span class="text-sm font-black text-emerald-400"> NM</span></div><div class="p-2 bg-gray-900/70 rounded-lg border border-gray-700/50"><span class="text-[10px] text-gray-400 block">Aircraft Max Range</span><span class="text-sm font-black text-cyan-400"> NM</span></div><div class="p-2 bg-gray-900/70 rounded-lg border border-gray-700/50"><span class="text-[10px] text-gray-400 block">Initial Heading</span><span class="text-sm font-bold text-amber-300"></span></div><div class="p-2 bg-gray-900/70 rounded-lg border border-gray-700/50"><span class="text-[10px] text-gray-400 block">Cruise Speed</span><span class="text-sm font-bold text-indigo-300"> kts</span></div></div><div class="space-y-1.5 pt-1"><div class="flex items-center justify-between text-[11px] font-mono"><span class=text-gray-300>Range Utilization: <b>%</b></span><span class="text-gray-400 text-[10px]"> NM / <!> NM</span></div><div class="w-full h-2.5 bg-gray-900 rounded-full overflow-hidden border border-gray-700"><div></div></div><div class="text-[10px] text-gray-400 italic"></div></div></div><div class="p-4 bg-gray-800/50 rounded-xl border border-gray-700/50 space-y-3"><div class="flex items-center justify-between"><label class="text-xs font-bold text-gray-300">Payload Type</label><div class="flex rounded-lg overflow-hidden border border-gray-700"><button>👥 Passengers (Max <!>)</button><button>📦 Air Cargo (Max <!> kg)</button></div></div></div><div class="grid grid-cols-1 md:grid-cols-2 gap-3"><div class="p-3 bg-gray-800/50 rounded-xl border border-gray-700/50 space-y-2"><div class="flex items-center justify-between"><label class="text-xs font-bold text-gray-300">Initial Fuel</label><span class="text-[10px] font-mono text-cyan-400 font-bold">Max: <!> Gal</span></div><div class="grid grid-cols-2 gap-2 items-center"><div></div><div class=space-y-1><label class="text-[10px] font-semibold text-gray-400">Fuel (Gallons)</label><div class="flex items-center gap-1"><input type=number min=1 step=1 class="w-full px-2.5 py-1.5 text-xs bg-gray-900 border border-gray-700 rounded-lg text-white font-mono font-bold focus:outline-none focus:border-indigo-500 text-right"><span class="text-xs text-gray-400 font-mono">gal</span></div></div></div></div><div class="p-3 bg-gray-800/50 rounded-xl border border-gray-700/50 space-y-1"><label class="text-xs font-bold text-emerald-400">Custom Contract Reward ($)</label><input type=number min=500 max=500000 step=500 class="w-full px-3 py-1.5 text-sm bg-gray-900 border border-gray-700 rounded-lg text-emerald-400 font-mono font-bold focus:outline-none focus:border-emerald-500"></div></div><div class="flex items-center gap-3 pt-2"><button class="flex-1 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs border border-gray-600 transition-all flex items-center justify-center gap-2 active:scale-95 shadow-md"><span>💾</span><span></span></button><button class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg shadow-emerald-950/60 disabled:opacity-50"></button></div></div><div class="lg:col-span-5 p-6 bg-gray-950/40 flex flex-col overflow-hidden"><div class="flex items-center justify-between pb-3 mb-4 border-b border-gray-800"><div class="flex items-center gap-2"><h3 class="text-sm font-bold text-white">Saved Scenarios Library</h3><span class="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-indigo-900/60 text-indigo-400 border border-indigo-700/40"></span></div></div><div class="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-1">`), _tmpl$8$4 = /* @__PURE__ */ template(`<option>[<!>] `), _tmpl$9$3 = /* @__PURE__ */ template(`<option> - <!> <!> • <!>ft `), _tmpl$10$2 = /* @__PURE__ */ template(`<option> - <!> • <!> NM <!> `), _tmpl$11$2 = /* @__PURE__ */ template(`<span class="text-amber-300 font-bold">⚠️ Warning: Route distance (<!> NM) exceeds <!>'s maximum range (<!> NM)! Aerial refueling will be required.`), _tmpl$12$2 = /* @__PURE__ */ template(`<span>🚀`), _tmpl$13$1 = /* @__PURE__ */ template(`<span>Launch Flight Now`), _tmpl$14$1 = /* @__PURE__ */ template(`<div class="flex flex-col items-center justify-center h-48 text-gray-500 text-xs text-center p-4"><span class="text-3xl mb-2">📁</span><span>No saved scenarios yet. Configure parameters on the left and click "Save Scenario"!`), _tmpl$15$1 = /* @__PURE__ */ template(`<div class="p-3 bg-gray-900/80 hover:bg-gray-850 border border-gray-800 hover:border-indigo-500/50 rounded-xl transition-all cursor-pointer group shadow-md"><div class="flex items-center justify-between mb-1.5"><span class="font-bold text-xs text-white group-hover:text-indigo-400 transition-colors truncate max-w-[180px]"></span><span class="text-xs font-black text-emerald-400 font-mono">$</span></div><div class="flex items-center justify-between text-[11px] text-gray-400 font-mono bg-gray-950/60 px-2 py-1 rounded mb-2"><span class="text-emerald-400 font-bold"></span><span>➔</span><span class="text-cyan-400 font-bold"></span><span class="text-gray-500 text-[10px]"> NM</span></div><div class="flex items-center justify-between text-[10px] text-gray-400"><span class="truncate max-w-[140px]">✈️ </span><span></span></div><div class="flex items-center gap-2 mt-2 pt-2 border-t border-gray-800"><button class="flex-1 py-1 px-2 rounded bg-emerald-700/80 hover:bg-emerald-600 text-white text-[10px] font-bold transition-colors flex items-center justify-center gap-1"><span>🚀</span><span>Quick Launch</span></button><button class="p-1 px-2 rounded bg-red-900/40 hover:bg-red-800/70 text-red-300 text-[10px] transition-colors"title="Delete scenario">🗑️`);
const CustomScenarioModal = (props) => {
  const [savedScenarios, setSavedScenarios] = createSignal([]);
  const [allRunways, setAllRunways] = createSignal([]);
  const [aircraftList, setAircraftList] = createSignal([]);
  const [editingId, setEditingId] = createSignal(null);
  const [scenarioName, setScenarioName] = createSignal("Custom Charter Flight");
  const [selectedAircraftId, setSelectedAircraftId] = createSignal("1");
  const [selectedOriginIcao, setSelectedOriginIcao] = createSignal("LTFM");
  const [selectedDestIcao, setSelectedDestIcao] = createSignal("LTFJ");
  const [originSearchTerm, setOriginSearchTerm] = createSignal("");
  const [destSearchTerm, setDestSearchTerm] = createSignal("");
  const [destDistFilter, setDestDistFilter] = createSignal("all");
  const [payloadType, setPayloadType] = createSignal("passenger");
  const [payloadAmount, setPayloadAmount] = createSignal(85);
  const [fuelPercent, setFuelPercent] = createSignal(75);
  const [fuelGallons, setFuelGallons] = createSignal(42);
  const [customReward, setCustomReward] = createSignal(12500);
  const [isLaunching, setIsLaunching] = createSignal(false);
  const loadData = async () => {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const saved = await CustomScenarioEngine.getSavedScenarios();
    setSavedScenarios(saved);
    const runways = getGeoFSRunways();
    setAllRunways(runways);
    const geofs = unsafeWindow.geofs;
    if ((_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation) {
      const loc = geofs.aircraft.instance.llaLocation;
      const nearest = findNearestAirport(loc[0], loc[1]);
      if (nearest == null ? void 0 : nearest.icao) {
        setSelectedOriginIcao(nearest.icao);
        const nextDest = runways.find((r) => r.icao !== nearest.icao);
        if (nextDest) setSelectedDestIcao(nextDest.icao);
      }
    } else if (runways.length > 0) {
      setSelectedOriginIcao(runways[0].icao);
      if (runways.length > 1) setSelectedDestIcao(runways[1].icao);
      else setSelectedDestIcao(runways[0].icao);
    }
    const acMap = /* @__PURE__ */ new Map();
    if ((geofs == null ? void 0 : geofs.aircraftList) && typeof geofs.aircraftList === "object") {
      for (const [id, ac] of Object.entries(geofs.aircraftList)) {
        if (!id) continue;
        const name = (ac == null ? void 0 : ac.name) || (typeof ac === "string" ? ac : `Aircraft #${id}`);
        if (name && String(name).trim()) {
          acMap.set(String(id), String(name).trim());
        }
      }
    }
    const curId = String(((_d = (_c = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _c.instance) == null ? void 0 : _d.id) || "1");
    const curName = (_g = (_f = (_e = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _e.instance) == null ? void 0 : _f.definition) == null ? void 0 : _g.name;
    if (curName && !acMap.has(curId)) {
      acMap.set(curId, String(curName).trim());
    }
    const acs = Array.from(acMap.entries()).map(([id, name]) => ({
      id,
      name
    })).sort((a, b) => {
      const numA = Number(a.id);
      const numB = Number(b.id);
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      return a.id.localeCompare(b.id);
    });
    if (acs.length === 0) {
      acs.push({
        id: curId,
        name: curName || "Standard Aircraft"
      });
    }
    setAircraftList(acs);
    const activeAircraftId = acMap.has(curId) ? curId : ((_h = acs[0]) == null ? void 0 : _h.id) || "1";
    setSelectedAircraftId(activeAircraftId);
    const initialPreset = getAircraftTransportPreset(activeAircraftId);
    const cap = getAircraftFuelPreset(activeAircraftId).capacityGal;
    setFuelGallons(Math.round(cap * fuelPercent() / 100));
    if (initialPreset.category === "VIP" && initialPreset.maxPassengers <= 1) {
      setPayloadType("passenger");
      setPayloadAmount(1);
    } else if (initialPreset.category === "VIP") {
      setPayloadType("passenger");
      setPayloadAmount(Math.min(4, initialPreset.maxPassengers));
    } else if (initialPreset.category === "Cargo") {
      setPayloadType("cargo");
      setPayloadAmount(Math.round(initialPreset.maxCargoKg * 0.5));
    } else if (initialPreset.category === "Bush / GA") {
      setPayloadType("passenger");
      setPayloadAmount(Math.min(2, initialPreset.maxPassengers));
    } else {
      setPayloadType("passenger");
      setPayloadAmount(Math.round(initialPreset.maxPassengers * 0.75));
    }
  };
  onMount(() => {
    setGeoFSPaused(unsafeWindow.geofs, true);
    loadData();
  });
  onCleanup(() => {
    setGeoFSPaused(unsafeWindow.geofs, false);
  });
  const getOriginAirport = () => {
    const rws = allRunways();
    const found = rws.find((r) => r.icao === selectedOriginIcao());
    if (found) return found;
    return rws[0] || {
      icao: selectedOriginIcao(),
      name: "Origin Airport",
      lat: 41.2753,
      lon: 28.7519,
      elevationFt: 300
    };
  };
  const getDestAirport = () => {
    const rws = allRunways();
    const found = rws.find((r) => r.icao === selectedDestIcao());
    if (found) return found;
    return rws[1] || {
      icao: selectedDestIcao(),
      name: "Destination Airport",
      lat: 40.8986,
      lon: 29.3092,
      elevationFt: 312
    };
  };
  const getSelectedAircraftName = () => {
    const found = aircraftList().find((a) => a.id === selectedAircraftId());
    return (found == null ? void 0 : found.name) || `Aircraft #${selectedAircraftId()}`;
  };
  const selectedPreset = () => {
    return getAircraftTransportPreset(selectedAircraftId());
  };
  const calculatedDistance = () => {
    const orig = getOriginAirport();
    const dest = getDestAirport();
    return Math.round(calculateDistanceNm(orig.lat, orig.lon, dest.lat, dest.lon));
  };
  const calculatedBearing = () => {
    const orig = getOriginAirport();
    const dest = getDestAirport();
    return calculateBearingDeg(orig.lat, orig.lon, dest.lat, dest.lon);
  };
  const calculatedBearingFormatted = () => {
    return formatBearingWithCompass(calculatedBearing());
  };
  const rangeUtilizationPercent = () => {
    const dist = calculatedDistance();
    const maxR = Math.max(1, selectedPreset().maxRangeNm);
    return Math.min(100, Math.round(dist / maxR * 100));
  };
  const fuelCapacityGal = () => {
    return getAircraftFuelPreset(selectedAircraftId()).capacityGal || 50;
  };
  const handleFuelPercentChange = (pct) => {
    const clampedPct = Math.max(5, Math.min(100, pct));
    setFuelPercent(clampedPct);
    const gal = Math.round(fuelCapacityGal() * clampedPct / 100);
    setFuelGallons(gal);
  };
  const handleFuelGallonsChange = (gal) => {
    const cap = fuelCapacityGal();
    const clampedGal = Math.max(1, Math.min(cap, gal));
    setFuelGallons(clampedGal);
    const pct = Math.round(clampedGal / Math.max(1, cap) * 100);
    setFuelPercent(pct);
  };
  const handleUseNearestOrigin = () => {
    var _a, _b;
    const geofs = unsafeWindow.geofs;
    const loc = (_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation;
    if (loc) {
      const nearest = findNearestAirport(loc[0], loc[1]);
      if (nearest == null ? void 0 : nearest.icao) {
        setSelectedOriginIcao(nearest.icao);
        Notify.infoNow(`Departure runway set: ${nearest.icao} (${nearest.name || "Runway"})`);
      }
    } else {
      Notify.warningNow("Aircraft position is not ready.");
    }
  };
  const filteredOriginRunways = () => {
    const q = originSearchTerm().trim().toLowerCase();
    const list = allRunways();
    if (!q) return list.slice(0, 150);
    return list.filter((r) => r.icao.toLowerCase().includes(q) || r.name && r.name.toLowerCase().includes(q) || r.city && r.city.toLowerCase().includes(q) || r.country && r.country.toLowerCase().includes(q)).slice(0, 150);
  };
  const filteredDestRunways = () => {
    const orig = getOriginAirport();
    const q = destSearchTerm().trim().toLowerCase();
    const filter = destDistFilter();
    let list = allRunways().filter((r) => r.icao !== orig.icao).map((r) => {
      const dist = calculateDistanceNm(orig.lat, orig.lon, r.lat, r.lon);
      const brg = calculateBearingDeg(orig.lat, orig.lon, r.lat, r.lon);
      return {
        ...r,
        distFromOrigin: dist,
        bearingFromOrigin: brg,
        bearingStr: formatBearingWithCompass(brg)
      };
    });
    if (q) {
      list = list.filter((r) => r.icao.toLowerCase().includes(q) || r.name && r.name.toLowerCase().includes(q) || r.city && r.city.toLowerCase().includes(q) || r.country && r.country.toLowerCase().includes(q));
    }
    if (filter === "near") {
      list = list.filter((r) => r.distFromOrigin <= 150);
    } else if (filter === "medium") {
      list = list.filter((r) => r.distFromOrigin > 150 && r.distFromOrigin <= 600);
    } else if (filter === "long") {
      list = list.filter((r) => r.distFromOrigin > 600);
    } else if (filter === "inRange") {
      const maxR = selectedPreset().maxRangeNm;
      list = list.filter((r) => r.distFromOrigin <= maxR);
    }
    list.sort((a, b) => a.distFromOrigin - b.distFromOrigin);
    return list.slice(0, 150);
  };
  const handleSave = async () => {
    const name = scenarioName().trim() || "Untitled Custom Flight";
    const orig = getOriginAirport();
    const dest = getDestAirport();
    const scenario = {
      id: editingId() || `sc_${Date.now()}`,
      name,
      aircraftId: selectedAircraftId(),
      aircraftName: getSelectedAircraftName(),
      originAirport: orig,
      destinationAirport: dest,
      fuelPercent: fuelPercent(),
      payload: {
        type: payloadType(),
        amount: payloadAmount(),
        maxCapacity: payloadAmount()
      },
      customReward: customReward(),
      createdAt: Date.now()
    };
    await CustomScenarioEngine.saveScenario(scenario);
    Notify.successNow(`Scenario "${name}" saved!`);
    setEditingId(null);
    const updated = await CustomScenarioEngine.getSavedScenarios();
    setSavedScenarios(updated);
  };
  const handleLoadScenarioIntoEditor = (sc) => {
    setEditingId(sc.id);
    setScenarioName(sc.name);
    setSelectedAircraftId(String(sc.aircraftId));
    setSelectedOriginIcao(sc.originAirport.icao);
    setSelectedDestIcao(sc.destinationAirport.icao);
    setPayloadType(sc.payload.type);
    setPayloadAmount(sc.payload.amount);
    setFuelPercent(sc.fuelPercent);
    const cap = getAircraftFuelPreset(sc.aircraftId).capacityGal;
    setFuelGallons(Math.round(cap * sc.fuelPercent / 100));
    setCustomReward(sc.customReward);
    Notify.infoNow(`Loaded "${sc.name}" into editor`);
  };
  const handleDeleteScenario = async (id, e) => {
    e.stopPropagation();
    await CustomScenarioEngine.deleteScenario(id);
    const updated = await CustomScenarioEngine.getSavedScenarios();
    setSavedScenarios(updated);
    Notify.infoNow("Scenario removed");
  };
  const handleLaunchCurrent = async () => {
    setIsLaunching(true);
    const name = scenarioName().trim() || "Custom Flight";
    const orig = getOriginAirport();
    const dest = getDestAirport();
    const scenario = {
      id: editingId() || `sc_${Date.now()}`,
      name,
      aircraftId: selectedAircraftId(),
      aircraftName: getSelectedAircraftName(),
      originAirport: orig,
      destinationAirport: dest,
      fuelPercent: fuelPercent(),
      payload: {
        type: payloadType(),
        amount: payloadAmount(),
        maxCapacity: payloadAmount()
      },
      customReward: customReward(),
      createdAt: Date.now()
    };
    const success = await CustomScenarioEngine.launchCustomScenario(scenario, () => {
      var _a;
      Notify.success(`Custom flight "${name}" started! Fly to ${dest.icao}`, "Custom Operations");
      (_a = props.onScenarioLaunched) == null ? void 0 : _a.call(props);
      props.onClose();
    }, () => {
      setIsLaunching(false);
    });
    if (!success) setIsLaunching(false);
  };
  const handleDirectLaunchScenario = async (sc, e) => {
    e.stopPropagation();
    setIsLaunching(true);
    const success = await CustomScenarioEngine.launchCustomScenario(sc, () => {
      var _a;
      Notify.success(`Custom flight "${sc.name}" started! Fly to ${sc.destinationAirport.icao}`, "Custom Operations");
      (_a = props.onScenarioLaunched) == null ? void 0 : _a.call(props);
      props.onClose();
    }, () => {
      setIsLaunching(false);
    });
    if (!success) setIsLaunching(false);
  };
  return (() => {
    var _el$ = _tmpl$7$4(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling, _el$6 = _el$3.nextSibling, _el$7 = _el$6.firstChild, _el$8 = _el$7.firstChild, _el$9 = _el$8.firstChild, _el$10 = _el$9.nextSibling, _el$11 = _el$8.nextSibling, _el$12 = _el$11.firstChild, _el$13 = _el$12.nextSibling, _el$14 = _el$13.nextSibling, _el$15 = _el$14.firstChild, _el$16 = _el$15.nextSibling, _el$17 = _el$16.firstChild, _el$18 = _el$17.nextSibling, _el$19 = _el$18.firstChild, _el$20 = _el$16.nextSibling, _el$21 = _el$20.firstChild, _el$22 = _el$21.nextSibling, _el$23 = _el$22.firstChild, _el$24 = _el$20.nextSibling, _el$25 = _el$24.firstChild, _el$26 = _el$25.nextSibling, _el$27 = _el$26.firstChild, _el$28 = _el$24.nextSibling, _el$29 = _el$28.firstChild, _el$30 = _el$29.nextSibling, _el$31 = _el$30.firstChild, _el$32 = _el$11.nextSibling, _el$33 = _el$32.firstChild, _el$34 = _el$33.firstChild, _el$35 = _el$34.firstChild, _el$36 = _el$35.nextSibling, _el$37 = _el$34.nextSibling, _el$38 = _el$37.firstChild, _el$39 = _el$38.firstChild, _el$40 = _el$39.firstChild, _el$41 = _el$40.nextSibling, _el$42 = _el$39.nextSibling, _el$43 = _el$42.nextSibling, _el$44 = _el$43.firstChild, _el$45 = _el$44.firstChild, _el$47 = _el$45.nextSibling;
    _el$47.nextSibling;
    var _el$54 = _el$37.nextSibling, _el$55 = _el$54.firstChild, _el$56 = _el$54.nextSibling, _el$57 = _el$33.nextSibling, _el$58 = _el$57.firstChild, _el$59 = _el$58.firstChild, _el$60 = _el$59.nextSibling, _el$61 = _el$60.firstChild, _el$62 = _el$58.nextSibling, _el$63 = _el$62.firstChild, _el$64 = _el$63.firstChild, _el$65 = _el$64.firstChild, _el$66 = _el$65.nextSibling, _el$67 = _el$64.nextSibling, _el$68 = _el$67.nextSibling, _el$69 = _el$68.firstChild, _el$70 = _el$69.firstChild, _el$72 = _el$70.nextSibling;
    _el$72.nextSibling;
    var _el$73 = _el$69.nextSibling;
    _el$73.firstChild;
    var _el$75 = _el$73.nextSibling, _el$76 = _el$75.firstChild, _el$78 = _el$76.nextSibling;
    _el$78.nextSibling;
    var _el$83 = _el$62.nextSibling, _el$84 = _el$83.firstChild, _el$85 = _el$84.firstChild, _el$86 = _el$84.nextSibling, _el$87 = _el$86.firstChild, _el$88 = _el$87.nextSibling, _el$89 = _el$88.nextSibling, _el$90 = _el$89.nextSibling, _el$91 = _el$90.nextSibling, _el$92 = _el$83.nextSibling, _el$93 = _el$32.nextSibling, _el$94 = _el$93.firstChild, _el$95 = _el$94.firstChild, _el$96 = _el$95.firstChild, _el$97 = _el$96.nextSibling, _el$98 = _el$97.firstChild, _el$99 = _el$98.nextSibling, _el$100 = _el$99.firstChild, _el$101 = _el$95.nextSibling, _el$102 = _el$101.firstChild, _el$103 = _el$102.nextSibling, _el$104 = _el$103.firstChild, _el$107 = _el$104.nextSibling, _el$105 = _el$107.nextSibling, _el$108 = _el$105.nextSibling;
    _el$108.nextSibling;
    var _el$109 = _el$94.nextSibling, _el$110 = _el$109.firstChild, _el$111 = _el$110.firstChild, _el$112 = _el$111.nextSibling, _el$113 = _el$112.firstChild, _el$114 = _el$110.nextSibling, _el$115 = _el$114.firstChild, _el$116 = _el$115.nextSibling, _el$117 = _el$116.firstChild, _el$118 = _el$114.nextSibling, _el$119 = _el$118.firstChild, _el$120 = _el$119.nextSibling, _el$121 = _el$118.nextSibling, _el$122 = _el$121.firstChild, _el$123 = _el$122.nextSibling, _el$124 = _el$123.firstChild, _el$125 = _el$109.nextSibling, _el$126 = _el$125.firstChild, _el$127 = _el$126.firstChild, _el$128 = _el$127.firstChild, _el$129 = _el$128.nextSibling, _el$130 = _el$129.firstChild, _el$131 = _el$127.nextSibling, _el$132 = _el$131.firstChild, _el$134 = _el$132.nextSibling;
    _el$134.nextSibling;
    var _el$135 = _el$126.nextSibling, _el$136 = _el$135.firstChild, _el$137 = _el$135.nextSibling, _el$148 = _el$93.nextSibling, _el$149 = _el$148.firstChild, _el$150 = _el$149.firstChild, _el$151 = _el$150.nextSibling, _el$152 = _el$151.firstChild, _el$153 = _el$152.firstChild, _el$155 = _el$153.nextSibling;
    _el$155.nextSibling;
    var _el$156 = _el$152.nextSibling, _el$157 = _el$156.firstChild, _el$159 = _el$157.nextSibling;
    _el$159.nextSibling;
    var _el$160 = _el$148.nextSibling, _el$161 = _el$160.firstChild, _el$162 = _el$161.firstChild, _el$163 = _el$162.firstChild, _el$164 = _el$163.nextSibling, _el$165 = _el$164.firstChild, _el$167 = _el$165.nextSibling;
    _el$167.nextSibling;
    var _el$168 = _el$162.nextSibling, _el$169 = _el$168.firstChild, _el$170 = _el$169.nextSibling, _el$171 = _el$170.firstChild, _el$172 = _el$171.nextSibling, _el$173 = _el$172.firstChild, _el$174 = _el$161.nextSibling, _el$175 = _el$174.firstChild, _el$176 = _el$175.nextSibling, _el$177 = _el$160.nextSibling, _el$178 = _el$177.firstChild, _el$179 = _el$178.firstChild, _el$180 = _el$179.nextSibling, _el$181 = _el$178.nextSibling, _el$184 = _el$7.nextSibling, _el$185 = _el$184.firstChild, _el$186 = _el$185.firstChild, _el$187 = _el$186.firstChild, _el$188 = _el$187.nextSibling, _el$190 = _el$185.nextSibling;
    _el$.addEventListener("keypress", (e) => {
      const target = e.target;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        e.stopPropagation();
      }
    });
    _el$.$$keyup = (e) => {
      const target = e.target;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        e.stopPropagation();
      }
    };
    _el$.$$keydown = (e) => {
      const target = e.target;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        e.stopPropagation();
      }
    };
    addEventListener(_el$5, "click", props.onClose, true);
    _el$10.addEventListener("keypress", (e) => e.stopPropagation());
    _el$10.$$keyup = (e) => e.stopPropagation();
    _el$10.$$keydown = (e) => e.stopPropagation();
    _el$10.$$input = (e) => setScenarioName(e.currentTarget.value);
    _el$13.addEventListener("change", (e) => {
      const newId = e.currentTarget.value;
      setSelectedAircraftId(newId);
      const preset = getAircraftTransportPreset(newId);
      const fuelPreset = getAircraftFuelPreset(newId);
      const cap = fuelPreset.capacityGal;
      setFuelGallons(Math.round(cap * fuelPercent() / 100));
      if (preset.category === "VIP" && preset.maxPassengers <= 1) {
        setPayloadType("passenger");
        setPayloadAmount(1);
      } else if (preset.category === "VIP") {
        setPayloadType("passenger");
        setPayloadAmount(Math.min(4, preset.maxPassengers));
      } else if (preset.category === "Cargo") {
        setPayloadType("cargo");
        setPayloadAmount(Math.round(preset.maxCargoKg * 0.5));
      } else if (preset.category === "Bush / GA") {
        setPayloadType("passenger");
        setPayloadAmount(Math.min(2, preset.maxPassengers));
      } else {
        setPayloadType("passenger");
        setPayloadAmount(Math.round(preset.maxPassengers * 0.75));
      }
    });
    insert(_el$13, createComponent(For, {
      get each() {
        return aircraftList();
      },
      children: (ac) => (() => {
        var _el$191 = _tmpl$8$4(), _el$192 = _el$191.firstChild, _el$194 = _el$192.nextSibling;
        _el$194.nextSibling;
        insert(_el$191, () => ac.id, _el$194);
        insert(_el$191, () => ac.name, null);
        createRenderEffect(() => _el$191.value = ac.id);
        return _el$191;
      })()
    }));
    insert(_el$15, () => selectedPreset().category);
    insert(_el$18, () => selectedPreset().maxRangeNm, _el$19);
    insert(_el$22, () => selectedPreset().cruiseSpeedKts, _el$23);
    insert(_el$26, () => selectedPreset().maxPassengers, _el$27);
    insert(_el$30, () => selectedPreset().maxCargoKg.toLocaleString(), _el$31);
    _el$36.$$click = handleUseNearestOrigin;
    insert(_el$40, () => getOriginAirport().icao);
    insert(_el$41, () => getOriginAirport().name || "Airfield Runway");
    insert(_el$42, () => [getOriginAirport().city, getOriginAirport().country].filter(Boolean).join(", ") || "GeoFS Runway Coordinates");
    insert(_el$44, () => getOriginAirport().elevationFt, _el$47);
    insert(_el$43, createComponent(Show, {
      get when() {
        return getOriginAirport().runwayHeading;
      },
      get children() {
        var _el$48 = _tmpl$$8();
        _el$48.firstChild;
        insert(_el$48, () => getOriginAirport().runwayHeading, null);
        return _el$48;
      }
    }), null);
    insert(_el$43, createComponent(Show, {
      get when() {
        return getOriginAirport().lengthFeet;
      },
      get children() {
        var _el$50 = _tmpl$2$5(), _el$51 = _el$50.firstChild, _el$53 = _el$51.nextSibling;
        _el$53.nextSibling;
        insert(_el$50, () => {
          var _a;
          return (_a = getOriginAirport().lengthFeet) == null ? void 0 : _a.toLocaleString();
        }, _el$53);
        return _el$50;
      }
    }), null);
    _el$55.addEventListener("keypress", (e) => e.stopPropagation());
    _el$55.$$keyup = (e) => e.stopPropagation();
    _el$55.$$keydown = (e) => e.stopPropagation();
    _el$55.$$input = (e) => setOriginSearchTerm(e.currentTarget.value);
    _el$56.addEventListener("change", (e) => setSelectedOriginIcao(e.currentTarget.value));
    insert(_el$56, createComponent(For, {
      get each() {
        return filteredOriginRunways();
      },
      children: (rw) => (() => {
        var _el$195 = _tmpl$9$3(), _el$196 = _el$195.firstChild, _el$200 = _el$196.nextSibling, _el$197 = _el$200.nextSibling, _el$201 = _el$197.nextSibling, _el$198 = _el$201.nextSibling, _el$202 = _el$198.nextSibling;
        _el$202.nextSibling;
        insert(_el$195, () => rw.icao, _el$196);
        insert(_el$195, () => rw.name || "Runway", _el$200);
        insert(_el$195, () => rw.city ? `(${rw.city})` : "", _el$201);
        insert(_el$195, () => rw.elevationFt, _el$202);
        insert(_el$195, (() => {
          var _c$ = memo(() => !!rw.lengthFeet);
          return () => _c$() ? `• ${rw.lengthFeet.toLocaleString()}ft` : "";
        })(), null);
        createRenderEffect(() => _el$195.value = rw.icao);
        return _el$195;
      })()
    }));
    insert(_el$60, calculatedDistance, _el$61);
    insert(_el$65, () => getDestAirport().icao);
    insert(_el$66, () => getDestAirport().name || "Airfield Runway");
    insert(_el$67, () => [getDestAirport().city, getDestAirport().country].filter(Boolean).join(", ") || "GeoFS Runway Coordinates");
    insert(_el$69, calculatedDistance, _el$72);
    insert(_el$73, calculatedBearingFormatted, null);
    insert(_el$75, () => getDestAirport().elevationFt, _el$78);
    insert(_el$68, createComponent(Show, {
      get when() {
        return getDestAirport().lengthFeet;
      },
      get children() {
        var _el$79 = _tmpl$2$5(), _el$80 = _el$79.firstChild, _el$82 = _el$80.nextSibling;
        _el$82.nextSibling;
        insert(_el$79, () => {
          var _a;
          return (_a = getDestAirport().lengthFeet) == null ? void 0 : _a.toLocaleString();
        }, _el$82);
        return _el$79;
      }
    }), null);
    _el$85.addEventListener("keypress", (e) => e.stopPropagation());
    _el$85.$$keyup = (e) => e.stopPropagation();
    _el$85.$$keydown = (e) => e.stopPropagation();
    _el$85.$$input = (e) => setDestSearchTerm(e.currentTarget.value);
    _el$87.$$click = () => setDestDistFilter("all");
    _el$88.$$click = () => setDestDistFilter("near");
    _el$89.$$click = () => setDestDistFilter("medium");
    _el$90.$$click = () => setDestDistFilter("long");
    _el$91.$$click = () => setDestDistFilter("inRange");
    _el$92.addEventListener("change", (e) => setSelectedDestIcao(e.currentTarget.value));
    insert(_el$92, createComponent(For, {
      get each() {
        return filteredDestRunways();
      },
      children: (rw) => (() => {
        var _el$203 = _tmpl$10$2(), _el$204 = _el$203.firstChild, _el$208 = _el$204.nextSibling, _el$205 = _el$208.nextSibling, _el$209 = _el$205.nextSibling, _el$206 = _el$209.nextSibling, _el$210 = _el$206.nextSibling;
        _el$210.nextSibling;
        insert(_el$203, () => rw.icao, _el$204);
        insert(_el$203, () => rw.name || "Runway", _el$208);
        insert(_el$203, () => rw.distFromOrigin, _el$209);
        insert(_el$203, () => rw.bearingStr ? `• ${rw.bearingStr}` : "", _el$210);
        insert(_el$203, (() => {
          var _c$2 = memo(() => !!rw.lengthFeet);
          return () => _c$2() ? `• ${rw.lengthFeet.toLocaleString()}ft` : "";
        })(), null);
        createRenderEffect(() => _el$203.value = rw.icao);
        return _el$203;
      })()
    }));
    insert(_el$99, () => getOriginAirport().icao, _el$100);
    insert(_el$99, () => getDestAirport().icao, null);
    insert(_el$103, () => Math.max(1, Math.round(calculatedDistance() / Math.max(50, selectedPreset().cruiseSpeedKts) * 60)), _el$107);
    insert(_el$103, () => selectedPreset().cruiseSpeedKts, _el$108);
    insert(_el$112, calculatedDistance, _el$113);
    insert(_el$116, () => selectedPreset().maxRangeNm.toLocaleString(), _el$117);
    insert(_el$120, calculatedBearingFormatted);
    insert(_el$123, () => selectedPreset().cruiseSpeedKts, _el$124);
    insert(_el$129, rangeUtilizationPercent, _el$130);
    insert(_el$131, calculatedDistance, _el$132);
    insert(_el$131, () => selectedPreset().maxRangeNm.toLocaleString(), _el$134);
    insert(_el$137, createComponent(Show, {
      get when() {
        return calculatedDistance() <= selectedPreset().maxRangeNm;
      },
      get fallback() {
        return (() => {
          var _el$211 = _tmpl$11$2(), _el$212 = _el$211.firstChild, _el$216 = _el$212.nextSibling, _el$213 = _el$216.nextSibling, _el$217 = _el$213.nextSibling, _el$214 = _el$217.nextSibling, _el$218 = _el$214.nextSibling;
          _el$218.nextSibling;
          insert(_el$211, calculatedDistance, _el$216);
          insert(_el$211, () => selectedPreset().name, _el$217);
          insert(_el$211, () => selectedPreset().maxRangeNm, _el$218);
          return _el$211;
        })();
      },
      get children() {
        var _el$138 = _tmpl$3$5(), _el$139 = _el$138.firstChild, _el$144 = _el$139.nextSibling, _el$140 = _el$144.nextSibling, _el$145 = _el$140.nextSibling, _el$141 = _el$145.nextSibling, _el$146 = _el$141.nextSibling, _el$142 = _el$146.nextSibling, _el$147 = _el$142.nextSibling;
        _el$147.nextSibling;
        insert(_el$138, calculatedDistance, _el$144);
        insert(_el$138, rangeUtilizationPercent, _el$145);
        insert(_el$138, () => selectedPreset().name, _el$146);
        insert(_el$138, () => selectedPreset().maxRangeNm.toLocaleString(), _el$147);
        return _el$138;
      }
    }));
    _el$152.$$click = () => {
      setPayloadType("passenger");
      const maxP = selectedPreset().maxPassengers || 1;
      setPayloadAmount(Math.min(payloadAmount(), maxP));
    };
    insert(_el$152, () => selectedPreset().maxPassengers, _el$155);
    _el$156.$$click = () => {
      setPayloadType("cargo");
      const maxC = selectedPreset().maxCargoKg || 100;
      setPayloadAmount(Math.min(payloadAmount(), maxC));
    };
    insert(_el$156, () => selectedPreset().maxCargoKg.toLocaleString(), _el$159);
    insert(_el$148, createComponent(Input, {
      type: "range",
      name: "payload_amount",
      get min() {
        return memo(() => payloadType() === "passenger")() ? selectedPreset().maxPassengers > 0 ? 1 : 0 : 25;
      },
      get max() {
        return memo(() => payloadType() === "passenger")() ? Math.max(1, selectedPreset().maxPassengers) : Math.max(50, selectedPreset().maxCargoKg);
      },
      get step() {
        return payloadType() === "passenger" ? 1 : 25;
      },
      get unit() {
        return payloadType() === "passenger" ? "Pax" : "kg";
      },
      get label() {
        return payloadType() === "passenger" ? "Passenger Count" : "Cargo Weight";
      },
      get value() {
        return payloadAmount();
      },
      onChange: (v) => setPayloadAmount(v),
      notifyMode: "none"
    }), null);
    insert(_el$164, () => fuelCapacityGal().toLocaleString(), _el$167);
    insert(_el$169, createComponent(Input, {
      type: "range",
      name: "fuel_percent",
      min: 5,
      max: 100,
      step: 5,
      unit: "%",
      label: "Percentage",
      get value() {
        return fuelPercent();
      },
      onChange: (v) => handleFuelPercentChange(v),
      notifyMode: "none"
    }));
    _el$173.addEventListener("keypress", (e) => e.stopPropagation());
    _el$173.$$keyup = (e) => e.stopPropagation();
    _el$173.$$keydown = (e) => e.stopPropagation();
    _el$173.$$input = (e) => handleFuelGallonsChange(Number(e.currentTarget.value) || 1);
    _el$176.addEventListener("keypress", (e) => e.stopPropagation());
    _el$176.$$keyup = (e) => e.stopPropagation();
    _el$176.$$keydown = (e) => e.stopPropagation();
    _el$176.$$input = (e) => setCustomReward(Number(e.currentTarget.value) || 1e3);
    _el$178.$$click = handleSave;
    insert(_el$180, () => editingId() ? "Update Saved Scenario" : "Save Scenario");
    _el$181.$$click = handleLaunchCurrent;
    insert(_el$181, createComponent(Show, {
      get when() {
        return isLaunching();
      },
      get fallback() {
        return [_tmpl$12$2(), _tmpl$13$1()];
      },
      get children() {
        return [_tmpl$4$4(), _tmpl$5$4()];
      }
    }));
    insert(_el$188, () => savedScenarios().length);
    insert(_el$185, createComponent(Show, {
      get when() {
        return editingId();
      },
      get children() {
        var _el$189 = _tmpl$6$4();
        _el$189.$$click = () => {
          setEditingId(null);
          setScenarioName("Custom Charter Flight");
        };
        return _el$189;
      }
    }), null);
    insert(_el$190, createComponent(Show, {
      get when() {
        return savedScenarios().length > 0;
      },
      get fallback() {
        return _tmpl$14$1();
      },
      get children() {
        return createComponent(For, {
          get each() {
            return savedScenarios();
          },
          children: (sc) => (() => {
            var _el$222 = _tmpl$15$1(), _el$223 = _el$222.firstChild, _el$224 = _el$223.firstChild, _el$225 = _el$224.nextSibling;
            _el$225.firstChild;
            var _el$227 = _el$223.nextSibling, _el$228 = _el$227.firstChild, _el$229 = _el$228.nextSibling, _el$230 = _el$229.nextSibling, _el$231 = _el$230.nextSibling, _el$232 = _el$231.firstChild, _el$233 = _el$227.nextSibling, _el$234 = _el$233.firstChild;
            _el$234.firstChild;
            var _el$236 = _el$234.nextSibling, _el$237 = _el$233.nextSibling, _el$238 = _el$237.firstChild, _el$239 = _el$238.nextSibling;
            _el$222.$$click = () => handleLoadScenarioIntoEditor(sc);
            insert(_el$224, () => sc.name);
            insert(_el$225, () => sc.customReward.toLocaleString(), null);
            insert(_el$228, () => sc.originAirport.icao);
            insert(_el$230, () => sc.destinationAirport.icao);
            insert(_el$231, () => calculateDistanceNm(sc.originAirport.lat, sc.originAirport.lon, sc.destinationAirport.lat, sc.destinationAirport.lon), _el$232);
            insert(_el$234, () => sc.aircraftName, null);
            insert(_el$236, () => sc.payload.type === "passenger" ? `👥 ${sc.payload.amount} Pax` : `📦 ${sc.payload.amount} kg`);
            _el$238.$$click = (e) => handleDirectLaunchScenario(sc, e);
            _el$239.$$click = (e) => handleDeleteScenario(sc.id, e);
            return _el$222;
          })()
        });
      }
    }));
    createRenderEffect((_p$) => {
      var _v$ = `px-2 py-0.5 rounded transition-colors whitespace-nowrap ${destDistFilter() === "all" ? "bg-cyan-600 text-white font-bold" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$2 = `px-2 py-0.5 rounded transition-colors whitespace-nowrap ${destDistFilter() === "near" ? "bg-cyan-600 text-white font-bold" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$3 = `px-2 py-0.5 rounded transition-colors whitespace-nowrap ${destDistFilter() === "medium" ? "bg-cyan-600 text-white font-bold" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$4 = `px-2 py-0.5 rounded transition-colors whitespace-nowrap ${destDistFilter() === "long" ? "bg-cyan-600 text-white font-bold" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$5 = `px-2 py-0.5 rounded transition-colors whitespace-nowrap ${destDistFilter() === "inRange" ? "bg-cyan-600 text-white font-bold" : "bg-gray-800 text-cyan-400 border border-cyan-800/40 hover:text-white"}`, _v$6 = `Airfields within aircraft maximum range (${selectedPreset().maxRangeNm} NM)`, _v$7 = calculatedDistance() <= selectedPreset().maxRangeNm ? "text-emerald-400" : "text-rose-400", _v$8 = `h-full rounded-full transition-all duration-300 ${calculatedDistance() <= selectedPreset().maxRangeNm ? "bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500" : "bg-rose-500"}`, _v$9 = `${Math.min(100, Math.max(2, rangeUtilizationPercent()))}%`, _v$10 = `px-3 py-1 text-xs font-bold transition-colors ${payloadType() === "passenger" ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$11 = `px-3 py-1 text-xs font-bold transition-colors ${payloadType() === "cargo" ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$12 = fuelCapacityGal(), _v$13 = isLaunching();
      _v$ !== _p$.e && className(_el$87, _p$.e = _v$);
      _v$2 !== _p$.t && className(_el$88, _p$.t = _v$2);
      _v$3 !== _p$.a && className(_el$89, _p$.a = _v$3);
      _v$4 !== _p$.o && className(_el$90, _p$.o = _v$4);
      _v$5 !== _p$.i && className(_el$91, _p$.i = _v$5);
      _v$6 !== _p$.n && setAttribute(_el$91, "title", _p$.n = _v$6);
      _v$7 !== _p$.s && className(_el$129, _p$.s = _v$7);
      _v$8 !== _p$.h && className(_el$136, _p$.h = _v$8);
      _v$9 !== _p$.r && ((_p$.r = _v$9) != null ? _el$136.style.setProperty("width", _v$9) : _el$136.style.removeProperty("width"));
      _v$10 !== _p$.d && className(_el$152, _p$.d = _v$10);
      _v$11 !== _p$.l && className(_el$156, _p$.l = _v$11);
      _v$12 !== _p$.u && setAttribute(_el$173, "max", _p$.u = _v$12);
      _v$13 !== _p$.c && (_el$181.disabled = _p$.c = _v$13);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0,
      s: void 0,
      h: void 0,
      r: void 0,
      d: void 0,
      l: void 0,
      u: void 0,
      c: void 0
    });
    createRenderEffect(() => _el$10.value = scenarioName());
    createRenderEffect(() => _el$13.value = selectedAircraftId());
    createRenderEffect(() => _el$55.value = originSearchTerm());
    createRenderEffect(() => _el$56.value = selectedOriginIcao());
    createRenderEffect(() => _el$85.value = destSearchTerm());
    createRenderEffect(() => _el$92.value = selectedDestIcao());
    createRenderEffect(() => _el$173.value = fuelGallons());
    createRenderEffect(() => _el$176.value = customReward());
    return _el$;
  })();
};
delegateEvents(["keydown", "keyup", "click", "input"]);
var _tmpl$$7 = /* @__PURE__ */ template(`<div class="p-4 rounded-2xl bg-gray-950/80 border border-gray-800 space-y-2"><div class="flex items-center justify-between"><div><span class="text-xs font-semibold text-gray-400 uppercase tracking-wider"></span><div class="text-lg font-bold font-mono text-white mt-0.5">$<!> <span class="text-xs text-gray-400 font-normal"></span></div></div><div class="text-right text-[11px] text-gray-400 font-mono"><div>H: $</div><div>L: $</div></div></div><div class="w-full overflow-hidden"><svg viewBox="0 0 450 120"class="w-full h-28"><line x1=40 y1=15 x2=435 y2=15 stroke=#374151 stroke-dasharray=3,3 stroke-width=0.8></line><line x1=40 y1=55 x2=435 y2=55 stroke=#374151 stroke-dasharray=3,3 stroke-width=0.8></line><line x1=40 y1=95 x2=435 y2=95 stroke=#374151 stroke-width=1></line><polyline fill=none stroke-width=2.5 stroke-linecap=round stroke-linejoin=round></polyline><line y1=10 y2=95 stroke=#f59e0b stroke-width=1.8 stroke-dasharray=3,2></line><text y=7 fill=#f59e0b font-size=9 font-family=monospace font-weight=bold text-anchor=middle>NOW</text><text x=40 y=115 fill=#9ca3af font-size=9 font-family=monospace>00:00</text><text x=138.75 y=115 fill=#9ca3af font-size=9 font-family=monospace>06:00</text><text x=237.5 y=115 fill=#9ca3af font-size=9 font-family=monospace>12:00</text><text x=336.25 y=115 fill=#9ca3af font-size=9 font-family=monospace>18:00</text><text x=435 y=115 fill=#9ca3af font-size=9 font-family=monospace text-anchor=end>24:00`), _tmpl$2$4 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[100000] flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in font-sans"><div class="bg-gray-900 border border-gray-700/80 rounded-2xl w-[94vw] max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden text-gray-100"><div class="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950"><div class="flex items-center space-x-3"><span class=text-3xl>📚</span><div><h3 class="font-bold text-white text-lg">Pilot Flight Logbook</h3><p class="text-xs text-gray-400">Chronological history of flights, settlements and performance ratings</p></div></div><div class="flex items-center space-x-3"><button type=button><span>💥</span><span></span></button><button type=button class="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors">✕</button></div></div><div class="flex-1 overflow-y-auto p-6 space-y-4"></div><div class="px-6 py-3 bg-gray-950 border-t border-gray-800 text-right"><button type=button class="px-5 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold rounded-xl transition-colors">Close Logbook`), _tmpl$3$4 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[100000] flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in font-sans"><div class="bg-gray-900 border border-gray-700/80 rounded-2xl w-[94vw] max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden text-gray-100"><div class="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950"><div class="flex items-center space-x-3"><span class=text-3xl>📈</span><div><h3 class="font-bold text-white text-lg">Aviation Market Economics</h3><p class="text-xs text-gray-400">24-Hour UTC pricing trends, commodity rates and fuel economics</p></div></div><button type=button class="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors">✕</button></div><div class="flex-1 overflow-y-auto p-6 space-y-4"><div class="grid grid-cols-1 md:grid-cols-3 gap-4"></div><div class="p-4 bg-gray-950/80 rounded-2xl border border-gray-800 space-y-2 text-xs text-gray-300"><h4 class="font-bold text-white text-sm">💡 Dynamic Market Economics Guide:</h4><p>• <b>Fixed Client Contracts:</b> Payout is locked upon contract acceptance based on exact Great-Circle distance (NM).</p><p>• <b>Settlement Upon Arrival:</b> Fuel burned during flight is deducted at the arrival airport's current fuel rate.</p><p>• <b>30-Minute Market Rotations:</b> Contract availability rotates synchronously every 30 minutes (UTC).</p><p>• <b>Pilot Rating Multipliers:</b> Smooth landings (&lt; -150 fpm) and passenger comfort grant substantial bonus revenue.</p></div></div><div class="px-6 py-3 bg-gray-950 border-t border-gray-800 text-right"><button type=button class="px-5 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold rounded-xl transition-colors">Close Market Panel`), _tmpl$4$3 = /* @__PURE__ */ template(`<div class="p-2 space-y-3.5 font-sans text-gray-100"><div class="flex items-center justify-between px-1"><h3 class="text-base font-bold text-white tracking-wide flex items-center"><span class=mr-2>✈️</span> Flight Career</h3><span class="text-xs font-mono px-2.5 py-0.5 rounded-full bg-blue-900/60 text-blue-300 border border-blue-700/50 font-bold">Certified Aviator</span></div><div class="grid grid-cols-3 gap-2"><div class="bg-gray-900/80 p-3 rounded-xl text-center border border-gray-800 shadow-md"><p class="text-[11px] text-gray-400">Account Balance</p><p class="font-display text-lg font-bold text-emerald-400 mt-0.5">$</p></div><div class="bg-gray-900/80 p-3 rounded-xl text-center border border-gray-800 shadow-md"><p class="text-[11px] text-gray-400">Total Flights</p><p class="font-display text-lg font-bold text-white mt-0.5"></p></div><div class="bg-gray-900/80 p-3 rounded-xl text-center border border-gray-800 shadow-md"><p class="text-[11px] text-gray-400">Active Fleet</p><p class="font-display text-lg font-bold text-sky-400 mt-0.5"> AC</p></div></div><div class="space-y-2.5 pt-1"><button type=button class="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"><span>🛫</span><span>Flight Operations & Contracts</span></button><button type=button class="w-full px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"><span>🛠️</span><span>Custom Scenario Builder</span></button><button type=button class="w-full px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium text-sm transition-colors shadow flex items-center justify-center space-x-2"><span>📚</span><span>Pilot Logbook & Flight Records</span></button><button type=button class="w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-medium text-sm transition-colors shadow flex items-center justify-center space-x-2"><span>📈</span><span>Aviation Market Economics`), _tmpl$5$3 = /* @__PURE__ */ template(`<div class="p-4 bg-gradient-to-br from-gray-900 via-blue-950/60 to-gray-950 border border-blue-500/50 rounded-2xl space-y-3 shadow-xl"><div class="flex justify-between items-center text-xs text-blue-300"><span class="font-bold uppercase tracking-wider flex items-center"><span></span></span><span class="font-mono bg-blue-900/80 px-2.5 py-0.5 rounded text-blue-200 text-xs font-semibold">Fixed: <!> NM</span></div><div class="flex items-start justify-between border-b border-gray-800 pb-2.5 gap-2"><div class="space-y-0.5 flex-1"><div class="text-[10px] text-gray-400 uppercase font-semibold">Origin Airport</div><div class="font-bold text-sm text-white"></div><div class="text-xs text-gray-400"></div></div><div class="text-right space-y-0.5 flex-1"><div class="text-[10px] text-emerald-400 uppercase font-semibold">Destination Airport</div><div class="font-bold text-sm text-emerald-300"></div><div class="text-xs text-gray-400"></div></div></div><div class="grid grid-cols-3 gap-2 bg-gray-950/90 rounded-xl p-3 text-center border border-gray-800"><div><div class="text-[10px] text-gray-400">Remaining Dist</div><div class="font-mono text-sm font-bold text-cyan-300 mt-0.5"> <span class="text-[10px] font-normal text-gray-400">NM</span></div></div><div><div class="text-[10px] text-gray-400">Target Bearing</div><div class="font-mono text-sm font-bold text-amber-400 mt-0.5">🧭 </div></div><div><div class="text-[10px] text-gray-400">Est. Time (ETE)</div><div class="font-mono text-sm font-bold text-white mt-0.5">~<!> <span class="text-[10px] font-normal text-gray-400">min</span></div></div></div><div class="flex items-center justify-between text-xs pt-1"><div class=text-gray-300><span>🛬 Assigned Runway: </span><b class=text-emerald-400></b></div><div class="font-bold text-green-400 text-sm font-mono">+$</div></div><div class="flex justify-between items-center text-xs pt-2 border-t border-gray-800"><span class=text-gray-400>📦 </span><button type=button class="text-xs text-red-400 hover:text-red-300 hover:underline font-semibold">Abort Contract`), _tmpl$6$3 = /* @__PURE__ */ template(`<div class="text-center py-20 text-gray-500 space-y-2"><div class=text-4xl></div><p class="text-sm font-medium">`), _tmpl$7$3 = /* @__PURE__ */ template(`<div class=space-y-3><div class="flex items-center justify-between border-b border-gray-800 pb-2"><h4 class="font-bold text-sm text-blue-400 uppercase tracking-wider">✈️ </h4><span class="text-xs text-gray-500 font-mono"> Flights Logged</span></div><div class="grid grid-cols-1 md:grid-cols-2 gap-3">`), _tmpl$8$3 = /* @__PURE__ */ template(`<span class="font-mono bg-red-900/80 text-red-200 border border-red-700/50 px-2.5 py-0.5 rounded text-xs font-bold">💥 CRASHED`), _tmpl$9$2 = /* @__PURE__ */ template(`<span class="font-bold text-green-400">Rating <!> (+$<!>)`), _tmpl$10$1 = /* @__PURE__ */ template(`<div><div class="flex justify-between items-center font-bold"><span class="text-white text-base flex items-center space-x-1.5"><span></span><span class=text-gray-500>➔</span><span></span></span></div><div class="text-gray-300 flex justify-between"><span>📦 </span><span>⏱️ <!>h</span></div><div class="flex justify-between items-center pt-2 border-t border-gray-700/50 text-xs"><span class="text-gray-500 font-mono"> • `), _tmpl$11$1 = /* @__PURE__ */ template(`<span class="font-mono bg-blue-900/60 text-blue-300 px-2.5 py-0.5 rounded text-xs"> NM`), _tmpl$12$1 = /* @__PURE__ */ template(`<span>`);
const MarketTrendChart = (props) => {
  const currentHour = (/* @__PURE__ */ new Date()).getUTCHours() + (/* @__PURE__ */ new Date()).getUTCMinutes() / 60;
  const values = props.trend.map((p) => p.rates[props.metricKey]);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;
  const width = 450;
  const height = 120;
  const padLeft = 40;
  const padRight = 15;
  const padTop = 15;
  const padBottom = 25;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const points = props.trend.map((p, idx) => {
    const x = padLeft + idx / 24 * chartW;
    const y = padTop + chartH - (p.rates[props.metricKey] - minVal) / range * chartH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const nowX = padLeft + currentHour / 24 * chartW;
  return (() => {
    var _el$ = _tmpl$$7(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling, _el$6 = _el$5.firstChild, _el$9 = _el$6.nextSibling, _el$7 = _el$9.nextSibling, _el$8 = _el$7.nextSibling, _el$10 = _el$3.nextSibling, _el$11 = _el$10.firstChild;
    _el$11.firstChild;
    var _el$13 = _el$11.nextSibling;
    _el$13.firstChild;
    var _el$15 = _el$2.nextSibling, _el$16 = _el$15.firstChild, _el$17 = _el$16.firstChild, _el$18 = _el$17.nextSibling, _el$19 = _el$18.nextSibling, _el$20 = _el$19.nextSibling, _el$21 = _el$20.nextSibling, _el$22 = _el$21.nextSibling, _el$23 = _el$22.nextSibling, _el$24 = _el$23.nextSibling, _el$25 = _el$24.nextSibling, _el$26 = _el$25.nextSibling;
    _el$26.nextSibling;
    insert(_el$4, () => props.title);
    insert(_el$5, () => props.currentValue.toFixed(props.metricKey === "cargoRatePerNm" ? 5 : props.metricKey === "passengerRatePerNm" ? 3 : 2), _el$9);
    insert(_el$8, () => props.unit);
    insert(_el$11, () => maxVal.toFixed(props.metricKey === "cargoRatePerNm" ? 4 : 2), null);
    insert(_el$13, () => minVal.toFixed(props.metricKey === "cargoRatePerNm" ? 4 : 2), null);
    setAttribute(_el$20, "points", points);
    setAttribute(_el$21, "x1", nowX);
    setAttribute(_el$21, "x2", nowX);
    setAttribute(_el$22, "x", nowX);
    createRenderEffect((_p$) => {
      var _v$ = props.color, _v$2 = props.color;
      _v$ !== _p$.e && ((_p$.e = _v$) != null ? _el$5.style.setProperty("color", _v$) : _el$5.style.removeProperty("color"));
      _v$2 !== _p$.t && setAttribute(_el$20, "stroke", _p$.t = _v$2);
      return _p$;
    }, {
      e: void 0,
      t: void 0
    });
    return _el$;
  })();
};
const renderCareerTab = async (module) => {
  const [showOperationsModal, setShowOperationsModal] = createSignal(false);
  const [showCustomModal, setShowCustomModal] = createSignal(false);
  const [showLogbookModal, setShowLogbookModal] = createSignal(false);
  const [showTrendsModal, setShowTrendsModal] = createSignal(false);
  const [hideCrashed, setHideCrashed] = createSignal(false);
  const toggleHideCrashed = () => {
    const next = !hideCrashed();
    setHideCrashed(next);
    Storage.set("career_logbook_hide_crashes", next);
  };
  const getFilteredFlights = (acId) => {
    const list = module.logbook[acId] || [];
    if (!hideCrashed()) return list;
    return list.filter((f) => f.status !== "crashed" && f.arrivalIcao !== "CRASHED");
  };
  const getVisibleAircraftIds = () => {
    return Object.keys(module.logbook).filter((acId) => getFilteredFlights(acId).length > 0);
  };
  const [activeMission, setActiveMission] = createSignal(module.currentMission);
  const [balance, setBalance] = createSignal(module.balance);
  const [remainingDistNm, setRemainingDistNm] = createSignal(0);
  const [liveBearing, setLiveBearing] = createSignal("");
  const [estRemainingMins, setEstRemainingMins] = createSignal(0);
  const [isWithin1Nm, setIsWithin1Nm] = createSignal(false);
  let navTimer = null;
  onMount(async () => {
    const savedHide = await Storage.get("career_logbook_hide_crashes", false);
    setHideCrashed(savedHide === true);
    navTimer = window.setInterval(() => {
      var _a, _b, _c, _d;
      if (activeMission() !== module.currentMission) {
        setActiveMission(module.currentMission);
      }
      if (balance() !== module.balance) {
        setBalance(module.balance);
      }
      const msn = module.currentMission;
      if (!msn) return;
      const geofs = unsafeWindow.geofs;
      const lla = (_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.llaLocation;
      if (!lla) return;
      const dest = msn.destinationAirport;
      const d = calculateDistanceNm(lla[0], lla[1], dest.lat, dest.lon);
      setRemainingDistNm(d);
      setIsWithin1Nm(d <= 1);
      const b = calculateBearingDeg(lla[0], lla[1], dest.lat, dest.lon);
      setLiveBearing(formatBearingWithCompass(b));
      const kias = ((_d = (_c = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _c.values) == null ? void 0 : _d.kias) || 200;
      const speedKts = Math.max(80, kias);
      const mins = Math.round(d / speedKts * 60);
      setEstRemainingMins(mins);
    }, 1e3);
  });
  onCleanup(() => {
    if (navTimer !== null) {
      clearInterval(navTimer);
      navTimer = null;
    }
    setGeoFSPaused(unsafeWindow.geofs, false);
  });
  const openLogbook = () => {
    setGeoFSPaused(unsafeWindow.geofs, true);
    setShowLogbookModal(true);
  };
  const closeLogbook = () => {
    setShowLogbookModal(false);
    setGeoFSPaused(unsafeWindow.geofs, false);
  };
  const openTrends = () => {
    setGeoFSPaused(unsafeWindow.geofs, true);
    setShowTrendsModal(true);
  };
  const closeTrends = () => {
    setShowTrendsModal(false);
    setGeoFSPaused(unsafeWindow.geofs, false);
  };
  const handleAbortContract = () => {
    module.currentMission = null;
    module.saveData();
    Storage.write("career_current_mission", null);
    setActiveMission(null);
    Notify.warning("Contract aborted. Payload safely returned.", "Operations");
  };
  const totalFlights = () => {
    let count = 0;
    Object.keys(module.logbook).forEach((id) => {
      count += module.logbook[id].length;
    });
    return count;
  };
  const fleetSize = () => Object.keys(module.logbook).length;
  const currentRates = () => MarketEngine.getCurrentRates();
  const todaysTrend = () => MarketEngine.getTodaysTrend();
  return [(() => {
    var _el$28 = _tmpl$4$3(), _el$29 = _el$28.firstChild, _el$30 = _el$29.nextSibling, _el$31 = _el$30.firstChild, _el$32 = _el$31.firstChild, _el$33 = _el$32.nextSibling;
    _el$33.firstChild;
    var _el$35 = _el$31.nextSibling, _el$36 = _el$35.firstChild, _el$37 = _el$36.nextSibling, _el$38 = _el$35.nextSibling, _el$39 = _el$38.firstChild, _el$40 = _el$39.nextSibling, _el$41 = _el$40.firstChild, _el$42 = _el$30.nextSibling, _el$43 = _el$42.firstChild, _el$44 = _el$43.nextSibling, _el$45 = _el$44.nextSibling, _el$46 = _el$45.nextSibling;
    insert(_el$33, () => balance().toLocaleString(), null);
    insert(_el$37, totalFlights);
    insert(_el$40, fleetSize, _el$41);
    insert(_el$28, createComponent(Show, {
      get when() {
        return activeMission();
      },
      children: (msn) => (() => {
        var _el$68 = _tmpl$5$3(), _el$69 = _el$68.firstChild, _el$70 = _el$69.firstChild, _el$71 = _el$70.firstChild, _el$72 = _el$70.nextSibling, _el$73 = _el$72.firstChild, _el$75 = _el$73.nextSibling;
        _el$75.nextSibling;
        var _el$76 = _el$69.nextSibling, _el$77 = _el$76.firstChild, _el$78 = _el$77.firstChild, _el$79 = _el$78.nextSibling, _el$80 = _el$79.nextSibling, _el$81 = _el$77.nextSibling, _el$82 = _el$81.firstChild, _el$83 = _el$82.nextSibling, _el$84 = _el$83.nextSibling, _el$85 = _el$76.nextSibling, _el$86 = _el$85.firstChild, _el$87 = _el$86.firstChild, _el$88 = _el$87.nextSibling, _el$89 = _el$88.firstChild, _el$90 = _el$86.nextSibling, _el$91 = _el$90.firstChild, _el$92 = _el$91.nextSibling;
        _el$92.firstChild;
        var _el$94 = _el$90.nextSibling, _el$95 = _el$94.firstChild, _el$96 = _el$95.nextSibling, _el$97 = _el$96.firstChild, _el$99 = _el$97.nextSibling;
        _el$99.nextSibling;
        var _el$100 = _el$85.nextSibling, _el$101 = _el$100.firstChild, _el$102 = _el$101.firstChild, _el$103 = _el$102.nextSibling, _el$104 = _el$101.nextSibling;
        _el$104.firstChild;
        var _el$106 = _el$100.nextSibling, _el$107 = _el$106.firstChild;
        _el$107.firstChild;
        var _el$109 = _el$107.nextSibling;
        insert(_el$70, (() => {
          var _c$ = memo(() => !!isWithin1Nm());
          return () => _c$() ? "🎯 Final Landing Approach (<1 NM)" : `Active Flight: ${msn().aircraftModel}`;
        })(), null);
        insert(_el$72, () => msn().fixedDistanceNm, _el$75);
        insert(_el$79, () => formatAirportDisplay(msn().originAirport).mainTitle);
        insert(_el$80, () => formatAirportDisplay(msn().originAirport).subDetail);
        insert(_el$83, () => formatAirportDisplay(msn().destinationAirport).mainTitle);
        insert(_el$84, () => formatAirportDisplay(msn().destinationAirport).subDetail);
        insert(_el$88, remainingDistNm, _el$89);
        insert(_el$92, () => liveBearing() || msn().initialBearingFormatted, null);
        insert(_el$96, estRemainingMins, _el$99);
        insert(_el$103, () => msn().destinationAirport.runwayHeading || "Active Runway");
        insert(_el$104, () => msn().grossRevenue.toLocaleString(), null);
        insert(_el$107, () => TransportEngine.getPayloadDescription(msn().payload), null);
        _el$109.$$click = handleAbortContract;
        createRenderEffect(() => className(_el$71, `w-2.5 h-2.5 rounded-full ${isWithin1Nm() ? "bg-emerald-400 animate-ping" : "bg-green-400 animate-pulse"} mr-2`));
        return _el$68;
      })()
    }), _el$42);
    _el$43.$$click = () => setShowOperationsModal(true);
    _el$44.$$click = () => setShowCustomModal(true);
    _el$45.$$click = openLogbook;
    _el$46.$$click = openTrends;
    insert(_el$28, createComponent(Show, {
      get when() {
        return showCustomModal();
      },
      get children() {
        return createComponent(Portal, {
          get mount() {
            return document.body;
          },
          get children() {
            return createComponent(CustomScenarioModal, {
              onClose: () => setShowCustomModal(false),
              onScenarioLaunched: () => {
                setActiveMission(module.currentMission);
                setBalance(module.balance);
              }
            });
          }
        });
      }
    }), null);
    insert(_el$28, createComponent(Show, {
      get when() {
        return showOperationsModal();
      },
      get children() {
        return createComponent(Portal, {
          get mount() {
            return document.body;
          },
          get children() {
            return createComponent(ScenariosModal, {
              onClose: () => setShowOperationsModal(false),
              onMissionSelected: () => {
                setActiveMission(module.currentMission);
                setBalance(module.balance);
              }
            });
          }
        });
      }
    }), null);
    insert(_el$28, createComponent(Show, {
      get when() {
        return showLogbookModal();
      },
      get children() {
        return createComponent(Portal, {
          get mount() {
            return document.body;
          },
          get children() {
            var _el$47 = _tmpl$2$4(), _el$48 = _el$47.firstChild, _el$49 = _el$48.firstChild, _el$50 = _el$49.firstChild, _el$51 = _el$50.nextSibling, _el$52 = _el$51.firstChild, _el$53 = _el$52.firstChild, _el$54 = _el$53.nextSibling, _el$55 = _el$52.nextSibling, _el$56 = _el$49.nextSibling, _el$57 = _el$56.nextSibling, _el$58 = _el$57.firstChild;
            _el$52.$$click = toggleHideCrashed;
            insert(_el$54, () => hideCrashed() ? "Crashes: Hidden" : "Crashes: Shown");
            _el$55.$$click = closeLogbook;
            insert(_el$56, createComponent(Show, {
              get when() {
                return getVisibleAircraftIds().length > 0;
              },
              get fallback() {
                return (() => {
                  var _el$110 = _tmpl$6$3(), _el$111 = _el$110.firstChild, _el$112 = _el$111.nextSibling;
                  insert(_el$111, () => hideCrashed() ? "🛡️" : "📖");
                  insert(_el$112, () => hideCrashed() ? "No non-crashed flights recorded yet, or all records are crashes (hidden)." : "No flight records logged yet. Fly contracts to build your career history!");
                  return _el$110;
                })();
              },
              get children() {
                return createComponent(For, {
                  get each() {
                    return getVisibleAircraftIds();
                  },
                  children: (acId) => {
                    const flights = () => getFilteredFlights(acId);
                    return (() => {
                      var _el$113 = _tmpl$7$3(), _el$114 = _el$113.firstChild, _el$115 = _el$114.firstChild;
                      _el$115.firstChild;
                      var _el$117 = _el$115.nextSibling, _el$118 = _el$117.firstChild, _el$119 = _el$114.nextSibling;
                      insert(_el$115, () => {
                        var _a;
                        return ((_a = flights()[0]) == null ? void 0 : _a.aircraftName) || `Aircraft ${acId}`;
                      }, null);
                      insert(_el$117, () => flights().length, _el$118);
                      insert(_el$119, createComponent(For, {
                        get each() {
                          return flights();
                        },
                        children: (f) => {
                          const isCrashed = f.status === "crashed" || f.arrivalIcao === "CRASHED";
                          return (() => {
                            var _el$120 = _tmpl$10$1(), _el$121 = _el$120.firstChild, _el$122 = _el$121.firstChild, _el$123 = _el$122.firstChild, _el$124 = _el$123.nextSibling, _el$125 = _el$124.nextSibling, _el$127 = _el$121.nextSibling, _el$128 = _el$127.firstChild;
                            _el$128.firstChild;
                            var _el$130 = _el$128.nextSibling, _el$131 = _el$130.firstChild, _el$133 = _el$131.nextSibling;
                            _el$133.nextSibling;
                            var _el$134 = _el$127.nextSibling, _el$135 = _el$134.firstChild, _el$136 = _el$135.firstChild;
                            className(_el$120, `p-4 rounded-2xl border text-xs space-y-2 transition-all ${isCrashed ? "bg-red-950/30 border-red-800/60 hover:bg-red-950/50" : "bg-gray-800/70 hover:bg-gray-800 border-gray-700/70"}`);
                            insert(_el$123, () => f.departureIcao);
                            className(_el$125, isCrashed ? "text-red-400 font-extrabold" : "");
                            insert(_el$125, () => f.arrivalIcao);
                            insert(_el$121, createComponent(Show, {
                              when: isCrashed,
                              get fallback() {
                                return (() => {
                                  var _el$143 = _tmpl$11$1(), _el$144 = _el$143.firstChild;
                                  insert(_el$143, () => f.flownDistanceNm, _el$144);
                                  return _el$143;
                                })();
                              },
                              get children() {
                                return _tmpl$8$3();
                              }
                            }), null);
                            insert(_el$128, () => f.payloadDescription, null);
                            insert(_el$130, () => f.flightDurationHours, _el$133);
                            insert(_el$135, () => new Date(f.landingTime).toLocaleDateString(), _el$136);
                            insert(_el$135, () => f.callsign, null);
                            insert(_el$134, createComponent(Show, {
                              get when() {
                                return f.financials;
                              },
                              get fallback() {
                                return (() => {
                                  var _el$145 = _tmpl$12$1();
                                  className(_el$145, isCrashed ? "text-red-400 font-semibold" : "text-gray-400");
                                  insert(_el$145, isCrashed ? "Mission Terminated" : "Free Flight");
                                  return _el$145;
                                })();
                              },
                              get children() {
                                var _el$137 = _tmpl$9$2(), _el$138 = _el$137.firstChild, _el$141 = _el$138.nextSibling, _el$139 = _el$141.nextSibling, _el$142 = _el$139.nextSibling;
                                _el$142.nextSibling;
                                insert(_el$137, () => f.financials.rating, _el$141);
                                insert(_el$137, () => f.financials.netIncome.toLocaleString(), _el$142);
                                return _el$137;
                              }
                            }), null);
                            return _el$120;
                          })();
                        }
                      }));
                      return _el$113;
                    })();
                  }
                });
              }
            }));
            _el$58.$$click = closeLogbook;
            createRenderEffect((_p$) => {
              var _v$3 = `flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 shadow-sm ${hideCrashed() ? "bg-red-950/80 border-red-700 text-red-300 hover:bg-red-900" : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750 hover:text-white"}`, _v$4 = hideCrashed() ? "Crashed flights hidden. Click to show." : "Crashed flights visible. Click to hide.";
              _v$3 !== _p$.e && className(_el$52, _p$.e = _v$3);
              _v$4 !== _p$.t && setAttribute(_el$52, "title", _p$.t = _v$4);
              return _p$;
            }, {
              e: void 0,
              t: void 0
            });
            return _el$47;
          }
        });
      }
    }), null);
    insert(_el$28, createComponent(Show, {
      get when() {
        return showTrendsModal();
      },
      get children() {
        return createComponent(Portal, {
          get mount() {
            return document.body;
          },
          get children() {
            var _el$59 = _tmpl$3$4(), _el$60 = _el$59.firstChild, _el$61 = _el$60.firstChild, _el$62 = _el$61.firstChild, _el$63 = _el$62.nextSibling, _el$64 = _el$61.nextSibling, _el$65 = _el$64.firstChild, _el$66 = _el$64.nextSibling, _el$67 = _el$66.firstChild;
            _el$63.$$click = closeTrends;
            insert(_el$65, createComponent(MarketTrendChart, {
              get trend() {
                return todaysTrend();
              },
              metricKey: "passengerRatePerNm",
              color: "#38bdf8",
              title: "Passenger Rate",
              unit: "/pax/NM",
              get currentValue() {
                return currentRates().passengerRatePerNm;
              }
            }), null);
            insert(_el$65, createComponent(MarketTrendChart, {
              get trend() {
                return todaysTrend();
              },
              metricKey: "cargoRatePerNm",
              color: "#34d399",
              title: "Air Cargo Rate",
              unit: "/kg/NM",
              get currentValue() {
                return currentRates().cargoRatePerNm;
              }
            }), null);
            insert(_el$65, createComponent(MarketTrendChart, {
              get trend() {
                return todaysTrend();
              },
              metricKey: "fuelRatePerGal",
              color: "#f87171",
              title: "Aviation Fuel",
              unit: "/gal",
              get currentValue() {
                return currentRates().fuelRatePerGal;
              }
            }), null);
            _el$67.$$click = closeTrends;
            return _el$59;
          }
        });
      }
    }), null);
    return _el$28;
  })()];
};
delegateEvents(["click"]);
const log$9 = Logger.create("CareerModule");
class CareerModule {
  constructor() {
    __publicField(this, "id", "career");
    __publicField(this, "name", "Career & Transport");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Flight scoring, dynamic aviation market and passenger/cargo transport contracts");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "core", null);
    __publicField(this, "stateMachine", null);
    __publicField(this, "unbindListeners", []);
    // Career State
    __publicField(this, "balance", 1e4);
    __publicField(this, "logbook", {});
    __publicField(this, "currentMission", null);
    __publicField(this, "availableMissions", []);
    __publicField(this, "fuelStartGal", 0);
    __publicField(this, "currentAircraftMassKg", 2500);
    __publicField(this, "currentAircraftId", "1");
    __publicField(this, "currentAircraftName", "Aircraft");
    __publicField(this, "cancelOnCrashSetting", true);
    __publicField(this, "destArrivalTimerMs", 0);
    __publicField(this, "isCrashedHandled", false);
    __publicField(this, "_isEnabled", false);
    __publicField(this, "lastLla", null);
    __publicField(this, "lastSaveCumulativeTime", 0);
  }
  isEnabled() {
    return this._isEnabled;
  }
  setCancelMissionOnCrash(enabled) {
    this.cancelOnCrashSetting = enabled;
  }
  async init(core2) {
    this.core = core2;
    unsafeWindow.__efiCareerModule = this;
    this.stateMachine = new FlightStateMachine(core2.eventBus);
    MarketEngine.init();
    await this.loadData();
    log$9.info("CareerModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    const bus = this.core.eventBus;
    this.cancelOnCrashSetting = await Storage.get("cancel_mission_on_crash") !== false;
    this.unbindListeners.push(
      bus.on("flight:tick", (tick) => {
        if (!this._isEnabled || !this.stateMachine) return;
        this.stateMachine.update(tick);
        this.checkDirectDestinationArrival(tick);
        this.checkCrashState(tick);
        if (this.currentMission && !tick.groundContact && tick.kias > 35) {
          const curLat = tick.lla[0];
          const curLon = tick.lla[1];
          if (this.lastLla) {
            const deltaNm = calculateDistanceNm(this.lastLla[0], this.lastLla[1], curLat, curLon);
            if (deltaNm > 0 && deltaNm < 5) {
              this.currentMission.cumulativeFlownNm = (this.currentMission.cumulativeFlownNm || 0) + deltaNm;
              const now = Date.now();
              if (now - this.lastSaveCumulativeTime > 1e4) {
                this.lastSaveCumulativeTime = now;
                Storage.write("career_current_mission", this.currentMission);
              }
            }
          }
          this.lastLla = [curLat, curLon];
        } else if (tick.groundContact) {
          this.lastLla = [tick.lla[0], tick.lla[1]];
        }
      }),
      bus.on("aircraft:changed", (data) => {
        var _a;
        const prevAircraftId = this.currentAircraftId;
        this.currentAircraftId = data.id;
        this.currentAircraftName = data.name;
        this.currentAircraftMassKg = data.massKg;
        (_a = this.stateMachine) == null ? void 0 : _a.reset();
        this.isCrashedHandled = false;
        this.destArrivalTimerMs = 0;
        this.availableMissions = [];
        this.lastLla = null;
        log$9.debug(`Aircraft updated in CareerModule: ${data.name}`);
        if (this.currentMission && prevAircraftId && String(prevAircraftId) !== String(data.id) && String(this.currentMission.aircraftId) !== String(data.id)) {
          log$9.warn(`Aircraft changed to ${data.id} during active mission (${this.currentMission.aircraftId}). Auto-aborting contract.`);
          this.currentMission = null;
          this.saveData();
          Storage.delete("career_current_mission");
          Notify.warning("Active transport contract cancelled: Aircraft was changed.", "Career System");
        }
      }),
      bus.on("flight:takeoff", (data) => {
        this.isCrashedHandled = false;
        this.handleTakeoff(data);
      }),
      bus.on("flight:landed", (data) => {
        this.handleLanding(data);
      })
    );
    log$9.info("CareerModule enabled and listening to flight dynamics");
  }
  async disable() {
    var _a;
    if (!this._isEnabled) return;
    this._isEnabled = false;
    for (const unbind of this.unbindListeners) {
      unbind();
    }
    this.unbindListeners = [];
    (_a = this.stateMachine) == null ? void 0 : _a.reset();
    log$9.info("CareerModule disabled");
  }
  async loadData() {
    try {
      const saved = await Storage.read("career_data", {
        balance: 1e4,
        logbook: {},
        currentMission: null
      });
      if (saved) {
        this.balance = saved.balance ?? 1e4;
        this.logbook = saved.logbook ?? {};
        this.currentMission = saved.currentMission ?? null;
      }
      if (!this.currentMission) {
        const directMission = await Storage.get("career_current_mission");
        if (directMission && directMission.destinationIcao) {
          this.currentMission = directMission;
        }
      }
      if (this.currentMission) {
        log$9.info(`Active mission successfully resumed on boot: En route to ${this.currentMission.destinationIcao}`);
        setTimeout(() => {
          if (this.currentMission) {
            Notify.info(
              `Active Contract Resumed: En route to ${this.currentMission.destinationIcao} (${this.currentMission.destinationAirport.name || "Destination"})`,
              "Operations"
            );
          }
        }, 1200);
      }
    } catch (e) {
      log$9.error("Failed to load career data:", e);
    }
  }
  saveData() {
    try {
      Storage.write("career_data", {
        balance: this.balance,
        logbook: this.logbook,
        currentMission: this.currentMission
      });
      Storage.write("career_current_mission", this.currentMission);
    } catch (e) {
      log$9.error("Failed to save career data:", e);
    }
  }
  /**
   * 1 NM Destination Radius Rule:
   * Handles air spawns or manual approach where aircraft stops within 1 NM of destination airport.
   */
  checkDirectDestinationArrival(tick) {
    var _a;
    if (!this.currentMission) {
      this.destArrivalTimerMs = 0;
      return;
    }
    const dest = this.currentMission.destinationAirport;
    if (!dest) return;
    const distNm = calculateDistanceNm(tick.lla[0], tick.lla[1], dest.lat, dest.lon);
    if (distNm <= 1 && tick.groundContact && tick.kias < 25) {
      this.destArrivalTimerMs += tick.deltaTime * 1e3;
      if (this.destArrivalTimerMs >= 3e3) {
        this.destArrivalTimerMs = 0;
        const tracking = (_a = this.stateMachine) == null ? void 0 : _a.getTrackingData();
        const durationMs = tracking ? Date.now() - tracking.takeoffTimestamp : 6e4;
        const flownDist = tracking ? tracking.flownDistanceNm : this.currentMission.fixedDistanceNm;
        this.handleLanding({
          airportIcao: dest.icao,
          coordinates: tick.lla,
          departureIcao: (tracking == null ? void 0 : tracking.departureIcao) || this.currentMission.originIcao,
          departureCoords: tracking == null ? void 0 : tracking.departureCoords,
          timestamp: Date.now(),
          flightDurationMs: Math.max(3e4, durationMs),
          flownDistanceNm: Math.max(1, flownDist),
          maxGForce: tracking ? tracking.maxGForce : 1.2,
          touchdownVsfpm: tick.verticalSpeedFpm || -150
        });
      }
    } else {
      this.destArrivalTimerMs = 0;
    }
  }
  /**
   * Crash detection and optional mission cancellation
   */
  checkCrashState(tick) {
    var _a, _b;
    if (this.isCrashedHandled || !this.currentMission) return;
    const geofs = unsafeWindow.geofs;
    const isCrashed = ((_b = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance) == null ? void 0 : _b.crashed) === true || tick.gForce > 9.5;
    if (isCrashed) {
      this.isCrashedHandled = true;
      if (this.cancelOnCrashSetting) {
        this.handleCrash();
      }
    }
  }
  handleCrash() {
    var _a;
    const activeMission = this.currentMission;
    if (!activeMission) return;
    const penalty = Math.min(this.balance, Math.round(activeMission.grossRevenue * 0.3 + 1500));
    this.balance = Math.max(0, this.balance - penalty);
    const acKey = String(this.currentAircraftId);
    if (!this.logbook[acKey]) this.logbook[acKey] = [];
    const geofs = unsafeWindow.geofs;
    const callsign = ((_a = geofs == null ? void 0 : geofs.userRecord) == null ? void 0 : _a.callsign) || "Pilot";
    this.logbook[acKey].unshift({
      aircraftId: this.currentAircraftId,
      aircraftName: this.currentAircraftName,
      departureIcao: activeMission.originIcao,
      arrivalIcao: "CRASHED",
      takeoffTime: Date.now() - 3e4,
      landingTime: Date.now(),
      flightDurationHours: "0.1",
      flownDistanceNm: Math.round((activeMission.cumulativeFlownNm || 0) * 10) / 10,
      fixedDistanceNm: activeMission.fixedDistanceNm,
      payloadDescription: TransportEngine.getPayloadDescription(activeMission.payload),
      callsign,
      status: "crashed"
    });
    this.currentMission = null;
    this.saveData();
    Storage.delete("career_current_mission");
    Modal.show({
      title: "Mission Failed: Aircraft Crashed 💥",
      content: `
        <div class="text-center space-y-3 font-sans p-2">
          <p class="text-red-500 font-bold text-sm">Aircraft structural failure or high-impact crash detected.</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            Contract cancelled. Emergency services & insurance deductibles: <span class="text-red-500 font-bold">-$${penalty}</span>
          </p>
          <p class="text-xs font-bold text-gray-700 dark:text-gray-300">Remaining Balance: $${this.balance}</p>
        </div>
      `,
      type: "error",
      position: "center",
      icon: "💥",
      overlay: true,
      buttons: [{ text: "Acknowledge", onClick: () => {
      }, style: "primary" }]
    });
    log$9.warn(`Mission failed due to crash. Penalty: $${penalty}`);
  }
  handleTakeoff(data) {
    var _a;
    const geofs = unsafeWindow.geofs;
    const anim = (_a = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _a.values;
    this.fuelStartGal = (anim == null ? void 0 : anim.fuelPercentage) !== void 0 ? anim.fuelPercentage : 100;
    if (this.currentMission) {
      const payloadDesc = TransportEngine.getPayloadDescription(this.currentMission.payload);
      Notify.success(
        `<b>Mission Active!</b><br/>En route to: <b>${this.currentMission.destinationIcao}</b><br/>Payload: ${payloadDesc}`,
        "Career"
      );
      log$9.info(`Departed ${data.airportIcao} on mission to ${this.currentMission.destinationIcao}`);
    } else {
      Notify.info(`Departed from ${data.airportIcao}. Free flight recorded.`, "Career");
      log$9.info(`Departed ${data.airportIcao} in free flight mode.`);
    }
  }
  handleLanding(data) {
    var _a, _b;
    const { airportIcao, flightDurationMs, flownDistanceNm, maxGForce, touchdownVsfpm } = data;
    const rates = MarketEngine.getCurrentRates();
    const geofs = unsafeWindow.geofs;
    const callsign = ((_a = geofs == null ? void 0 : geofs.userRecord) == null ? void 0 : _a.callsign) || "Pilot";
    const actualFlownDistanceNm = Math.round(
      Math.max(flownDistanceNm, ((_b = this.currentMission) == null ? void 0 : _b.cumulativeFlownNm) || 0) * 10
    ) / 10;
    let settlement = void 0;
    let title = "Flight Summary 🛬";
    let modalType = "info";
    let messageHtml = "";
    const flightDurationSec = flightDurationMs / 1e3;
    const estimatedBurnedGal = Math.max(1, flightDurationSec * 0.04);
    const activeMission = this.currentMission;
    if (activeMission) {
      const distToDest = calculateDistanceNm(
        data.coordinates[0],
        data.coordinates[1],
        activeMission.destinationAirport.lat,
        activeMission.destinationAirport.lon
      );
      const isArrivalValid = airportIcao === activeMission.destinationIcao || distToDest <= 1.2;
      if (isArrivalValid) {
        settlement = FinancialEngine.calculateSettlement(
          activeMission.grossRevenue,
          activeMission.fixedDistanceNm,
          activeMission.ratePerUnitNm,
          activeMission.baseHandlingFee,
          flightDurationMs,
          activeMission.expectedDurationMs,
          maxGForce,
          touchdownVsfpm,
          estimatedBurnedGal,
          rates.fuelRatePerGal
        );
        this.balance += settlement.netIncome;
        title = `Contract Completed: Rating ${settlement.rating} ✈️`;
        modalType = settlement.rating === "S" || settlement.rating === "A" ? "success" : "info";
        const pDesc = TransportEngine.getPayloadDescription(activeMission.payload);
        const bonusColor = settlement.totalBonusPenalty >= 0 ? "text-green-500" : "text-red-500";
        const bonusSign = settlement.totalBonusPenalty >= 0 ? "+$" : "-$";
        messageHtml = `
          <div class="space-y-3 font-sans text-sm">
            <div class="bg-gray-100 dark:bg-gray-800/60 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
              <div class="flex justify-between items-center mb-1">
                <span class="font-bold text-base text-gray-900 dark:text-white">${activeMission.originIcao} ➔ ${activeMission.destinationIcao}</span>
                <span class="font-mono bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded text-xs">
                  Fixed: ${activeMission.fixedDistanceNm} NM
                </span>
              </div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                Flown: ${actualFlownDistanceNm} NM | Time: ${(flightDurationMs / 6e4).toFixed(1)}m | Payload: ${pDesc}
              </div>
            </div>

            <div class="space-y-1.5 p-3 bg-gray-50 dark:bg-black/30 rounded-lg text-xs">
              <div class="flex justify-between">
                <span>Fixed Contract Value:</span>
                <span class="font-semibold text-gray-800 dark:text-gray-200">$${settlement.grossContractRevenue}</span>
              </div>
              <div class="flex justify-between ${bonusColor}">
                <span>Performance & Comfort (VS: ${touchdownVsfpm.toFixed(0)} fpm, Max G: ${maxGForce}G):</span>
                <span>${bonusSign}${Math.abs(settlement.totalBonusPenalty)}</span>
              </div>
              <div class="flex justify-between text-red-500">
                <span>Fuel Expenses (${settlement.burnedFuelGal} gal @ $${settlement.fuelPricePerGal}/gal):</span>
                <span>-$${settlement.fuelCost}</span>
              </div>
              <div class="border-t border-gray-300 dark:border-gray-700 pt-2 mt-2 flex justify-between font-bold text-sm">
                <span class="text-gray-900 dark:text-white">Net Payout:</span>
                <span class="text-green-600 dark:text-green-400">+$${settlement.netIncome}</span>
              </div>
              <div class="flex justify-between text-xs text-gray-500">
                <span>New Account Balance:</span>
                <span class="font-bold text-gray-700 dark:text-gray-300">$${this.balance}</span>
              </div>
            </div>
          </div>
        `;
        log$9.info(`Mission to ${activeMission.destinationIcao} complete. Net income: $${settlement.netIncome}`);
      } else {
        modalType = "warning";
        title = "Mission Diverted / Incomplete ⚠️";
        messageHtml = `
          <div class="text-center space-y-2 p-2">
            <p class="font-semibold text-amber-600 dark:text-amber-400">Landed at ${airportIcao} instead of ${activeMission.destinationIcao}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Contract payload was safely returned. No client payout awarded for diverted delivery.
            </p>
            <p class="text-xs font-bold text-gray-700 dark:text-gray-300">Balance: $${this.balance}</p>
          </div>
        `;
        log$9.warn(`Mission diverted. Landed at ${airportIcao} instead of ${activeMission.destinationIcao}`);
      }
      this.currentMission = null;
      Storage.write("career_current_mission", null);
    } else {
      messageHtml = `
        <div class="text-center space-y-2 p-2">
          <p class="font-semibold text-blue-600 dark:text-blue-400">Flight Complete: ${airportIcao}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            Recorded ${(flightDurationMs / 6e4).toFixed(1)} min free flight (${flownDistanceNm} NM).
          </p>
          <p class="text-xs text-gray-400">Accept contracts in Flight Operations to earn revenue!</p>
        </div>
      `;
    }
    const acKey = String(this.currentAircraftId);
    if (!this.logbook[acKey]) {
      this.logbook[acKey] = [];
    }
    const logEntry = {
      aircraftId: this.currentAircraftId,
      aircraftName: this.currentAircraftName,
      departureIcao: activeMission ? activeMission.originIcao : data.departureIcao || (data.departureCoords ? findNearestAirport(data.departureCoords[0], data.departureCoords[1]).icao : "ORIG"),
      arrivalIcao: airportIcao,
      takeoffTime: Date.now() - flightDurationMs,
      landingTime: Date.now(),
      flightDurationHours: (flightDurationMs / 36e5).toFixed(2),
      flownDistanceNm: actualFlownDistanceNm,
      fixedDistanceNm: (settlement == null ? void 0 : settlement.fixedDistanceNm) ?? actualFlownDistanceNm,
      payloadDescription: activeMission ? TransportEngine.getPayloadDescription(activeMission.payload) : "Free Flight",
      financials: settlement,
      callsign,
      status: "completed"
    };
    this.logbook[acKey].unshift(logEntry);
    this.saveData();
    Modal.show({
      title,
      content: messageHtml,
      type: modalType,
      position: "center",
      icon: "📋",
      overlay: true,
      width: "max-w-md",
      buttons: [{ text: "Close", onClick: () => {
      }, style: "primary" }]
    });
  }
  getTabDefinition() {
    return {
      id: "career",
      title: "Career",
      icon: FlightIcon,
      order: 40,
      className: "bg-gray-800 dark:bg-black/70",
      render: async () => {
        return await renderCareerTab(this);
      }
    };
  }
  getSettingsDefinition() {
    return {
      id: "career",
      label: "Career & Transport",
      description: "Flight logging, fixed contract missions and aviation market economics"
    };
  }
}
const careerModule = new CareerModule();
const log$8 = Logger.create("TransportModule");
class TransportModule {
  constructor() {
    __publicField(this, "id", "transport");
    __publicField(this, "name", "Transport Operations");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Commercial flight contract dispatch board, cargo/passenger payloads and operations");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "requires", ["career"]);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
    __publicField(this, "unbindListeners", []);
    // Active mission state
    __publicField(this, "currentMission", null);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(core2) {
    this.core = core2;
    unsafeWindow.__efiTransportModule = this;
    await this.loadActiveMission();
    log$8.info("TransportModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    this.unbindListeners.push(
      this.core.eventBus.on("flight:landed", () => {
      })
    );
    log$8.info("TransportModule enabled");
  }
  async disable() {
    if (!this._isEnabled || !this.core) return;
    this._isEnabled = false;
    for (const unbind of this.unbindListeners) {
      unbind();
    }
    this.unbindListeners = [];
    log$8.info("TransportModule disabled");
  }
  async loadActiveMission() {
    const saved = await Storage.get("career_current_mission");
    if (saved && typeof saved === "object") {
      this.currentMission = saved;
    }
  }
  setActiveMission(mission) {
    this.currentMission = mission;
    Storage.write("career_current_mission", mission);
  }
  abortCurrentMission() {
    if (!this.currentMission) return;
    const msn = this.currentMission;
    this.setActiveMission(null);
    Notify.warning(`Contract aborted: ${msn.originIcao} ➔ ${msn.destinationIcao}. Payload safely returned.`, "Transport Operations");
  }
}
const transportModule = new TransportModule();
const log$7 = Logger.create("MarketModule");
class MarketModule {
  constructor() {
    __publicField(this, "id", "market");
    __publicField(this, "name", "Aviation Market");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Real-time economic index, dynamic passenger/cargo rates and fuel spot market");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "requires", ["career"]);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  getCore() {
    return this.core;
  }
  async init(core2) {
    this.core = core2;
    unsafeWindow.__efiMarketModule = this;
    MarketEngine.init();
    log$7.info("MarketModule initialized.");
  }
  async enable() {
    if (this._isEnabled) return;
    this._isEnabled = true;
    log$7.info("MarketModule enabled");
  }
  async disable() {
    if (!this._isEnabled) return;
    this._isEnabled = false;
    log$7.info("MarketModule disabled");
  }
  getCurrentRates() {
    return MarketEngine.getCurrentRates();
  }
  getTodaysTrend() {
    return MarketEngine.getTodaysTrend();
  }
}
const marketModule = new MarketModule();
const log$6 = Logger.create("SaveManager");
const SAVE_STORAGE_KEY = "aircraft_save";
const getAircraft = () => {
  var _a, _b;
  return (_b = (_a = unsafeWindow.geofs) == null ? void 0 : _a.aircraft) == null ? void 0 : _b.instance;
};
const getAircraftKey = () => {
  const aircraft = getAircraft();
  if (!(aircraft == null ? void 0 : aircraft.id)) {
    log$6.warn("No aircraft loaded");
    return null;
  }
  return `${SAVE_STORAGE_KEY}_${aircraft.id}`;
};
const extractDefinitionData = () => {
  var _a;
  const { allowed } = Props.Definition || { allowed: [] };
  const definition = (_a = getAircraft()) == null ? void 0 : _a.definition;
  if (!definition || !allowed) {
    return {};
  }
  const data = {};
  for (const prop of allowed) {
    if (prop.name && prop.name in definition) {
      data[prop.name] = definition[prop.name];
    }
  }
  return data;
};
const extractEngineData = () => {
  var _a;
  const { allowed } = Props.Engines || { allowed: [] };
  const engines = (_a = getAircraft()) == null ? void 0 : _a.engines;
  if (!engines || !allowed) {
    return [];
  }
  const data = [];
  for (let i = 0; i < engines.length; i++) {
    const engineData = {};
    for (const prop of allowed) {
      if (prop.name && prop.name in engines[i]) {
        engineData[prop.name] = engines[i][prop.name];
      }
    }
    data.push({
      index: i,
      name: engines[i].name || `Engine ${i + 1}`,
      data: engineData
    });
  }
  return data;
};
const applyDefinitionData = (data) => {
  var _a;
  const definition = (_a = getAircraft()) == null ? void 0 : _a.definition;
  if (!definition) return 0;
  let appliedCount = 0;
  for (const [key, value] of Object.entries(data)) {
    if (key in definition) {
      definition[key] = value;
      appliedCount++;
    }
  }
  return appliedCount;
};
const applyEngineData = (enginesData) => {
  var _a;
  const engines = (_a = getAircraft()) == null ? void 0 : _a.engines;
  if (!engines) return 0;
  let appliedCount = 0;
  for (const engineData of enginesData) {
    if (engineData.index < engines.length) {
      for (const [key, value] of Object.entries(engineData.data)) {
        if (key in engines[engineData.index]) {
          engines[engineData.index][key] = value;
          appliedCount++;
        }
      }
    }
  }
  return appliedCount;
};
class SaveManager {
  static async save() {
    var _a;
    try {
      const aircraftKey = getAircraftKey();
      if (!aircraftKey) {
        Notify.errorNow("No aircraft loaded");
        return false;
      }
      const aircraft = getAircraft();
      const definitionData = extractDefinitionData();
      const engineData = extractEngineData();
      if (Object.keys(definitionData).length === 0 && engineData.length === 0) {
        Notify.errorNow("No data to save");
        return false;
      }
      const saveData = {
        aircraftId: aircraft.id,
        aircraftName: ((_a = aircraft.definition) == null ? void 0 : _a.name) || "Unknown",
        timestamp: Date.now(),
        version: Storage.version,
        definition: definitionData,
        engines: engineData
      };
      await Storage.set(aircraftKey, saveData);
      const defCount = Object.keys(definitionData).length;
      const engCount = engineData.reduce((sum, e) => sum + Object.keys(e.data).length, 0);
      Notify.successNow(`Saved ${saveData.aircraftName}: ${defCount} definition, ${engCount} engine properties`);
      return true;
    } catch (error) {
      log$6.error("Save failed:", error);
      Notify.errorNow("Failed to save aircraft configuration");
      return false;
    }
  }
  static async load() {
    try {
      const aircraftKey = getAircraftKey();
      if (!aircraftKey) {
        Notify.errorNow("No aircraft loaded");
        return false;
      }
      const saveData = await Storage.get(aircraftKey);
      if (!saveData) {
        Notify.infoNow("No saved configuration found for this aircraft");
        return false;
      }
      let parsedData = saveData;
      if (typeof saveData === "string") {
        try {
          parsedData = JSON.parse(saveData);
        } catch (e) {
          log$6.error("Failed to parse save data string:", e);
        }
      }
      let defApplied = 0;
      let engApplied = 0;
      if (parsedData.definition && Object.keys(parsedData.definition).length > 0) {
        defApplied = applyDefinitionData(parsedData.definition);
      }
      if (parsedData.engines && parsedData.engines.length > 0) {
        engApplied = applyEngineData(parsedData.engines);
      }
      const savedDate = new Date(parsedData.timestamp).toLocaleString();
      Notify.successNow(`Loaded: ${defApplied} def, ${engApplied} eng props (saved: ${savedDate})`);
      setTimeout(() => core.reload(), 100);
      return true;
    } catch (error) {
      log$6.error("Load failed:", error);
      Notify.errorNow("Failed to load aircraft configuration");
      return false;
    }
  }
  static async delete() {
    try {
      const aircraftKey = getAircraftKey();
      if (!aircraftKey) {
        Notify.errorNow("No aircraft loaded");
        return false;
      }
      const exists = await Storage.has(aircraftKey);
      if (!exists) {
        Notify.infoNow("No saved configuration to delete");
        return false;
      }
      await Storage.remove(aircraftKey);
      Notify.successNow("Saved configuration deleted");
      return true;
    } catch (error) {
      log$6.error("Delete failed:", error);
      Notify.errorNow("Failed to delete saved configuration");
      return false;
    }
  }
}
const log$5 = Logger.create("ConfigurationManager");
const AIRCRAFT_PROFILES_KEY = "addon_aircraft_profiles";
const GLOBAL_PROFILES_KEY = "addon_global_profiles";
const GLOBAL_PROFILE_SETTING_KEYS = {
  fuelCapacityMultiplier: FuelEngine.STORAGE_KEYS.capacityMultiplier,
  fuelConsumptionMultiplier: FuelEngine.STORAGE_KEYS.consumptionMultiplier,
  radarRange: RADAR_STORAGE_KEYS.range,
  radarShowLabels: RADAR_STORAGE_KEYS.showLabels,
  radarSweepSpeed: RADAR_STORAGE_KEYS.sweepSpeed,
  radarShowDestination: RADAR_STORAGE_KEYS.showDestination,
  radarShowAirports: RADAR_STORAGE_KEYS.showAirports,
  radarShowTerrainMap: RADAR_STORAGE_KEYS.showTerrainMap,
  radarShowTraffic: RADAR_STORAGE_KEYS.showTraffic,
  radarAirborneOnly: RADAR_STORAGE_KEYS.airborneTrafficOnly,
  radarBlimpEffect: RADAR_STORAGE_KEYS.blimpEffect,
  radarBlimpOpacity: RADAR_STORAGE_KEYS.blimpOpacity,
  markerSelfColor: MARKER_STORAGE_KEYS.selfColor,
  markerOtherColor: MARKER_STORAGE_KEYS.otherColor,
  markerStrokeColor: MARKER_STORAGE_KEYS.strokeColor,
  cancelMissionOnCrash: "cancel_mission_on_crash",
  careerLogbookHideCrashes: "career_logbook_hide_crashes"
};
const GLOBAL_PROFILE_SETTING_DEFAULTS = {
  [GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier]: 1,
  [GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier]: 1,
  [GLOBAL_PROFILE_SETTING_KEYS.radarRange]: 50,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowLabels]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarSweepSpeed]: 4,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowDestination]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowTerrainMap]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowTraffic]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarAirborneOnly]: false,
  [GLOBAL_PROFILE_SETTING_KEYS.radarBlimpEffect]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarBlimpOpacity]: 0.9,
  [GLOBAL_PROFILE_SETTING_KEYS.markerSelfColor]: "#ffc107",
  [GLOBAL_PROFILE_SETTING_KEYS.markerOtherColor]: "#3155B1",
  [GLOBAL_PROFILE_SETTING_KEYS.markerStrokeColor]: "#ffffff",
  [GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes]: false
};
const NATO_PHONETIC = [
  "Alpha",
  "Bravo",
  "Charlie",
  "Delta",
  "Echo",
  "Foxtrot",
  "Golf",
  "Hotel",
  "India",
  "Kilo",
  "Lima",
  "Mike",
  "Nova",
  "Omega",
  "Phantom",
  "Sierra",
  "Tango",
  "Victor",
  "Vortex",
  "Whiskey",
  "Zenith"
];
const FLEET_TAGS = [
  "Fleet",
  "Cruiser",
  "Skyline",
  "Heavy",
  "Aero",
  "Stratosphere",
  "Horizon",
  "Mach",
  "Viper",
  "Titan",
  "Falcon"
];
class ConfigurationManager {
  /**
   * Generates creative auto-names like Config-Alpha-2026 or Fleet-Heavy-9X
   */
  static generateAutoName(type, customAcName) {
    const year = (/* @__PURE__ */ new Date()).getFullYear();
    const phonetic = NATO_PHONETIC[Math.floor(Math.random() * NATO_PHONETIC.length)];
    if (type === "global") {
      const num = Math.floor(10 + Math.random() * 90);
      return `Config-${phonetic}-${year}-${num}`;
    } else {
      const tag = FLEET_TAGS[Math.floor(Math.random() * FLEET_TAGS.length)];
      let acPart = customAcName ? customAcName.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10) : "";
      if (!acPart) acPart = "Heavy";
      return `${tag}-${acPart}-${phonetic}`;
    }
  }
  // --- AIRCRAFT PROFILES ---
  static async getAircraftProfiles() {
    try {
      const list = await Storage.get(AIRCRAFT_PROFILES_KEY, []);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      log$5.error("Failed to read aircraft profiles:", e);
      return [];
    }
  }
  static async saveAircraftProfile(name, notes) {
    var _a, _b, _c, _d;
    try {
      const geofs = unsafeWindow.geofs;
      const ac = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
      if (!(ac == null ? void 0 : ac.id)) {
        Notify.errorNow("No active aircraft loaded in GeoFS");
        return null;
      }
      const acName = ((_b = ac.definition) == null ? void 0 : _b.name) || `Aircraft ${ac.id}`;
      const profileName = (name == null ? void 0 : name.trim()) || this.generateAutoName("aircraft", acName);
      const defData = {};
      const allowedDef = ((_c = Props.Definition) == null ? void 0 : _c.allowed) || [];
      if (ac.definition) {
        if (allowedDef.length > 0) {
          for (const item of allowedDef) {
            if (item.name && item.name in ac.definition) {
              defData[item.name] = ac.definition[item.name];
            }
          }
        } else {
          for (const [k, v] of Object.entries(ac.definition)) {
            if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") {
              defData[k] = v;
            }
          }
        }
      }
      const enginesData = [];
      const allowedEngines = ((_d = Props.Engines) == null ? void 0 : _d.allowed) || [];
      let maxThrust = 0;
      let maxRPM = 0;
      if (Array.isArray(ac.engines)) {
        for (let i = 0; i < ac.engines.length; i++) {
          const eng = ac.engines[i];
          const engObj = {};
          if (allowedEngines.length > 0) {
            for (const item of allowedEngines) {
              if (item.name && item.name in eng) {
                engObj[item.name] = eng[item.name];
              }
            }
          } else {
            for (const [k, v] of Object.entries(eng)) {
              if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") {
                engObj[k] = v;
              }
            }
          }
          if (typeof eng.thrust === "number" && eng.thrust > maxThrust) maxThrust = eng.thrust;
          if (typeof eng.maxRPM === "number" && eng.maxRPM > maxRPM) maxRPM = eng.maxRPM;
          enginesData.push({
            index: i,
            name: eng.name || `Engine ${i + 1}`,
            data: engObj
          });
        }
      }
      const profile = {
        id: `ac_profile_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: profileName,
        type: "aircraft",
        aircraftId: ac.id,
        aircraftName: acName,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: Storage.version,
        notes: (notes == null ? void 0 : notes.trim()) || void 0,
        definition: defData,
        engines: enginesData,
        summary: {
          definitionPropsCount: Object.keys(defData).length,
          enginesCount: enginesData.length,
          maxThrust: maxThrust || void 0,
          maxRPM: maxRPM || void 0
        }
      };
      const profiles = await this.getAircraftProfiles();
      profiles.unshift(profile);
      await Storage.set(AIRCRAFT_PROFILES_KEY, profiles);
      Notify.successNow(`Saved Aircraft Profile: "${profile.name}" (${profile.summary.definitionPropsCount} props, ${profile.summary.enginesCount} engines)`);
      return profile;
    } catch (e) {
      log$5.error("Failed to save aircraft profile:", e);
      Notify.errorNow("Failed to save aircraft profile: " + String(e));
      return null;
    }
  }
  static async applyAircraftProfile(profile) {
    var _a;
    try {
      const geofs = unsafeWindow.geofs;
      const ac = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
      if (!ac) {
        Notify.errorNow("No active aircraft in GeoFS");
        return false;
      }
      let defApplied = 0;
      if (ac.definition && profile.definition) {
        for (const [key, value] of Object.entries(profile.definition)) {
          if (key in ac.definition) {
            ac.definition[key] = value;
            defApplied++;
          }
        }
      }
      let engApplied = 0;
      if (Array.isArray(ac.engines) && Array.isArray(profile.engines)) {
        for (const engProfile of profile.engines) {
          if (engProfile.index < ac.engines.length) {
            const targetEng = ac.engines[engProfile.index];
            for (const [key, value] of Object.entries(engProfile.data)) {
              if (key in targetEng) {
                targetEng[key] = value;
                engApplied++;
              }
            }
          }
        }
      }
      Notify.successNow(`Applied Profile "${profile.name}": ${defApplied} definitions, ${engApplied} engine props updated`);
      return true;
    } catch (e) {
      log$5.error("Failed to apply aircraft profile:", e);
      Notify.errorNow("Failed to apply aircraft profile: " + String(e));
      return false;
    }
  }
  // --- GLOBAL ADDON PROFILES ---
  static async getGlobalProfiles() {
    try {
      const list = await Storage.get(GLOBAL_PROFILES_KEY, []);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      log$5.error("Failed to read global profiles:", e);
      return [];
    }
  }
  static async saveGlobalProfile(name, notes) {
    try {
      const profileName = (name == null ? void 0 : name.trim()) || this.generateAutoName("global");
      const allModules = core.modules.getAll();
      const moduleStates = {};
      const enabledList = [];
      const disabledList = [];
      for (const mod of allModules) {
        const isEn = core.modules.isEnabled(mod.id);
        moduleStates[mod.id] = isEn;
        if (isEn) enabledList.push(mod.name || mod.id);
        else disabledList.push(mod.name || mod.id);
      }
      const settingsData = {};
      for (const [key, defaultValue] of Object.entries(GLOBAL_PROFILE_SETTING_DEFAULTS)) {
        settingsData[key] = await Storage.get(key, defaultValue);
      }
      const profile = {
        id: `global_profile_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: profileName,
        type: "global",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: Storage.version,
        notes: (notes == null ? void 0 : notes.trim()) || void 0,
        modules: moduleStates,
        settings: settingsData,
        summary: {
          enabledModules: enabledList,
          disabledModules: disabledList
        }
      };
      const profiles = await this.getGlobalProfiles();
      profiles.unshift(profile);
      await Storage.set(GLOBAL_PROFILES_KEY, profiles);
      Notify.successNow(`Saved Global Profile: "${profile.name}" (${enabledList.length} modules active)`);
      return profile;
    } catch (e) {
      log$5.error("Failed to save global profile:", e);
      Notify.errorNow("Failed to save global profile: " + String(e));
      return null;
    }
  }
  static async applyGlobalProfile(profile) {
    try {
      if (!profile || !profile.modules || typeof profile.modules !== "object" || Array.isArray(profile.modules)) {
        throw new Error("Global profile is missing its module-state map.");
      }
      if (profile.settings !== void 0 && (!profile.settings || typeof profile.settings !== "object" || Array.isArray(profile.settings))) {
        throw new Error("Global profile contains an invalid settings map.");
      }
      for (const [moduleId, shouldEnable] of Object.entries(profile.modules)) {
        if (typeof shouldEnable !== "boolean") continue;
        if (!core.modules.get(moduleId)) {
          log$5.warn(`Skipping unknown module "${moduleId}" in global profile.`);
          continue;
        }
        const current = core.modules.isEnabled(moduleId);
        if (current === shouldEnable) continue;
        const changed = shouldEnable ? await core.modules.enable(moduleId) : await core.modules.disable(moduleId);
        if (!changed) {
          throw new Error(`Could not ${shouldEnable ? "enable" : "disable"} module "${moduleId}".`);
        }
      }
      await this.applyGlobalSettings(profile.settings || {});
      const enabledCount = core.modules.getAll().filter((module) => core.modules.isEnabled(module.id)).length;
      Notify.successNow(`Applied Global Profile "${profile.name}" (${enabledCount} modules active)`);
      reloadUI();
      return true;
    } catch (e) {
      log$5.error("Failed to apply global profile:", e);
      Notify.errorNow("Failed to apply global profile: " + String(e));
      return false;
    }
  }
  static async applyGlobalSettings(settings) {
    var _a, _b, _c;
    const values = { ...settings };
    const legacyKeys = /* @__PURE__ */ new Set([
      "fuel_multiplier",
      "fuel_infinite",
      "radar_range_nm",
      "radar_show_runways"
    ]);
    if (values.fuel_multiplier !== void 0) {
      const legacyFuelMultiplier = Number(values.fuel_multiplier);
      if (Number.isFinite(legacyFuelMultiplier)) {
        values[_a = GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier] ?? (values[_a] = legacyFuelMultiplier);
      }
    }
    if (values.radar_range_nm !== void 0) {
      values[_b = GLOBAL_PROFILE_SETTING_KEYS.radarRange] ?? (values[_b] = values.radar_range_nm);
    }
    if (values.radar_show_runways !== void 0) {
      values[_c = GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports] ?? (values[_c] = values.radar_show_runways);
    }
    if (values.fuel_infinite !== void 0) {
      log$5.warn("Ignoring legacy fuel_infinite profile setting; unlimited fuel is not supported by the current fuel engine.");
    }
    const handled = /* @__PURE__ */ new Set();
    const applyNumber = (key, apply) => {
      const value = values[key];
      if (typeof value === "number" && Number.isFinite(value)) {
        apply(value);
        handled.add(key);
      }
    };
    const applyBoolean = (key, apply) => {
      const value = values[key];
      if (typeof value === "boolean") {
        apply(value);
        handled.add(key);
      }
    };
    const applyColor = (key, apply) => {
      const value = values[key];
      if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) {
        apply(value);
        handled.add(key);
      }
    };
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier, (v) => FuelEngine.setCapacityMultiplier(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier, (v) => FuelEngine.setConsumptionMultiplier(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.radarRange, (v) => RadarEngine.setRange(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.radarSweepSpeed, (v) => RadarEngine.setSweepSpeed(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.radarBlimpOpacity, (v) => RadarEngine.setBlimpOpacity(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowLabels, (v) => RadarEngine.setShowLabels(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowDestination, (v) => RadarEngine.setShowDestination(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports, (v) => RadarEngine.setShowAirports(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowTerrainMap, (v) => RadarEngine.setShowTerrainMap(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowTraffic, (v) => RadarEngine.setShowTraffic(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarAirborneOnly, (v) => RadarEngine.setAirborneTrafficOnly(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarBlimpEffect, (v) => RadarEngine.setBlimpEffect(v));
    applyColor(GLOBAL_PROFILE_SETTING_KEYS.markerSelfColor, (v) => MarkerEngine.setSelfColor(v));
    applyColor(GLOBAL_PROFILE_SETTING_KEYS.markerOtherColor, (v) => MarkerEngine.setOtherColor(v));
    applyColor(GLOBAL_PROFILE_SETTING_KEYS.markerStrokeColor, (v) => MarkerEngine.setStrokeColor(v));
    const crashSetting = values[GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash];
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash, (value) => {
      var _a2, _b2;
      (_b2 = (_a2 = unsafeWindow.__efiCareerModule) == null ? void 0 : _a2.setCancelMissionOnCrash) == null ? void 0 : _b2.call(_a2, value);
    });
    const hideCrashes = values[GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes];
    if (typeof hideCrashes === "boolean") {
      await Storage.set(GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes, hideCrashes);
      handled.add(GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes);
    }
    const knownSettingKeys = new Set(Object.keys(GLOBAL_PROFILE_SETTING_DEFAULTS));
    for (const [key, value] of Object.entries(values)) {
      if (handled.has(key) || legacyKeys.has(key)) continue;
      if (knownSettingKeys.has(key)) {
        log$5.warn(`Ignoring invalid value for global profile setting "${key}".`);
        continue;
      }
      await Storage.set(key, value);
    }
    if (typeof crashSetting === "boolean") {
      await Storage.set(GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash, crashSetting);
    }
  }
  // --- DELETE & MANAGEMENT ---
  static async deleteProfile(id, type) {
    try {
      if (type === "aircraft") {
        const profiles = await this.getAircraftProfiles();
        const filtered = profiles.filter((p) => p.id !== id);
        await Storage.set(AIRCRAFT_PROFILES_KEY, filtered);
      } else {
        const profiles = await this.getGlobalProfiles();
        const filtered = profiles.filter((p) => p.id !== id);
        await Storage.set(GLOBAL_PROFILES_KEY, filtered);
      }
      Notify.successNow("Profile deleted successfully");
      return true;
    } catch (e) {
      log$5.error("Failed to delete profile:", e);
      Notify.errorNow("Failed to delete profile");
      return false;
    }
  }
  // --- IMPORT / EXPORT ---
  static exportProfileJson(profile) {
    return JSON.stringify(profile, null, 2);
  }
  static async importProfileJson(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed || !parsed.type || !parsed.name) {
        throw new Error("Invalid profile JSON structure: missing type or name");
      }
      parsed.id = `${parsed.type}_imported_${Date.now()}`;
      parsed.updatedAt = Date.now();
      if (parsed.type === "aircraft") {
        const profiles = await this.getAircraftProfiles();
        profiles.unshift(parsed);
        await Storage.set(AIRCRAFT_PROFILES_KEY, profiles);
      } else if (parsed.type === "global") {
        const profiles = await this.getGlobalProfiles();
        profiles.unshift(parsed);
        await Storage.set(GLOBAL_PROFILES_KEY, profiles);
      } else {
        throw new Error(`Unsupported profile type: ${parsed.type}`);
      }
      Notify.successNow(`Imported ${parsed.type} profile: "${parsed.name}"`);
      return parsed;
    } catch (e) {
      log$5.error("Failed to import profile JSON:", e);
      Notify.errorNow("Failed to import profile: " + String(e));
      return null;
    }
  }
}
var _tmpl$$6 = /* @__PURE__ */ template(`<div class="grid grid-cols-1 md:grid-cols-2 gap-4">`), _tmpl$2$3 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[100010] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"><div class="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl"><div class="flex justify-between items-center pb-2 border-b border-gray-800"><h4 class="font-bold text-white text-base">Save New <!> Profile</h4><button type=button class="text-gray-400 hover:text-white">✕</button></div><div class="space-y-3 text-xs"><div><label class="block font-semibold text-gray-300 mb-1">Profile Name</label><input type=text class="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 font-mono"></div><div><label class="block font-semibold text-gray-300 mb-1">Optional Notes</label><textarea rows=2 placeholder="e.g. Optimized for high-altitude cruise, extra climb thrust..."class="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"></textarea></div></div><div class="flex justify-end space-x-2 pt-2 border-t border-gray-800"><button type=button class="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors">Cancel</button><button type=button class="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow transition-all">Confirm Save`), _tmpl$3$3 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[100010] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"><div class="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl"><div class="flex justify-between items-center pb-2 border-b border-gray-800"><h4 class="font-bold text-white text-base">Import Profile from JSON</h4><button type=button class="text-gray-400 hover:text-white">✕</button></div><div class="space-y-2 text-xs"><p class=text-gray-400>Paste the exported profile JSON string below:</p><textarea rows=8 placeholder="{&quot;type&quot;: &quot;aircraft&quot;, &quot;name&quot;: &quot;Fleet-Heavy-Alpha&quot;, ...}"class="w-full p-3 bg-gray-950 border border-gray-700 rounded-lg text-white font-mono text-[11px] focus:outline-none focus:border-indigo-500"></textarea></div><div class="flex justify-end space-x-2 pt-2 border-t border-gray-800"><button type=button class="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors">Cancel</button><button type=button class="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow transition-all">Import & Save`), _tmpl$4$2 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[100000] flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md animate-fade-in font-sans select-none"><div class="bg-gray-900 border border-gray-700/80 rounded-2xl w-[95vw] max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden text-gray-100"><div class="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 shrink-0"><div class="flex items-center space-x-3"><div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl shadow-lg shadow-indigo-900/40">⚙️</div><div><div class="flex items-center space-x-2"><h3 class="font-bold text-white text-lg tracking-wide">Configuration Preset Browser</h3><span class="px-2 py-0.5 text-[10px] font-bold bg-indigo-900/60 text-indigo-300 rounded border border-indigo-700/50">Dual Profile Hub</span></div><p class="text-xs text-gray-400">Save, load, inspect and exchange aircraft physics & global addon setups</p></div></div><button type=button class="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors">✕</button></div><div class="px-6 py-3 bg-gray-800/50 border-b border-gray-800 flex flex-wrap items-center justify-between gap-3 shrink-0"><div class="flex items-center space-x-2 bg-gray-900/80 p-1 rounded-xl border border-gray-700/60"><button type=button><span>✈️</span><span>Aircraft Profiles</span><span class="text-[10px] bg-black/30 px-1.5 py-0.2 rounded-full font-mono ml-1"></span></button><button type=button><span>🌐</span><span>Global Addon Profiles</span><span class="text-[10px] bg-black/30 px-1.5 py-0.2 rounded-full font-mono ml-1"></span></button></div><div class="flex items-center space-x-3"><div class="relative w-56"><input type=text placeholder="Filter profiles..."class="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"><span class="absolute left-2.5 top-1.5 text-gray-500 text-xs">🔍</span></div><button type=button class="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md transition-all active:scale-95"><span>💾</span><span>Save Current </span></button><button type=button class="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-750 text-gray-300 hover:text-white border border-gray-700 text-xs font-bold rounded-lg transition-colors"title="Import Profile from JSON string"><span>📥</span><span>Import JSON</span></button></div></div><div class="flex-1 overflow-y-auto p-6 custom-scrollbar"></div><div class="px-6 py-3 bg-gray-950 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400 shrink-0"><span>Configurations are permanently saved in Tampermonkey storage.</span><button type=button class="px-5 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold rounded-xl transition-colors">Close Hub`), _tmpl$5$2 = /* @__PURE__ */ template(`<div class="text-center py-20 text-gray-500 space-y-2"><div class=text-4xl>✈️</div><p class="text-sm font-medium">No Aircraft Profiles saved yet.</p><p class="text-xs text-gray-600">Configure your aircraft in Definitions / Engines tabs and click "Save Current Aircraft" to create your first profile.`), _tmpl$6$2 = /* @__PURE__ */ template(`<p class="text-xs text-gray-300 italic bg-gray-900/40 p-2 rounded mb-3 border border-gray-700/30">"<!>"`), _tmpl$7$2 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800/50 text-amber-300">⚡ Max Thrust: <!> N`), _tmpl$8$2 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 rounded bg-purple-950/60 border border-purple-800/50 text-purple-300">🔄 Max RPM: `), _tmpl$9$1 = /* @__PURE__ */ template(`<div class="flex flex-col justify-between bg-gray-800/80 hover:bg-gray-800 border border-gray-700/70 hover:border-emerald-500/50 rounded-xl p-4 transition-all duration-200 shadow-md"><div><div class="flex items-center justify-between pb-2 mb-2 border-b border-gray-700/60"><div><h4 class="font-bold text-white text-sm flex items-center space-x-2"><span>✈️</span><span></span></h4><p class="text-[10px] text-gray-400 font-mono mt-0.5">Base Aircraft: <b class=text-gray-200></b> (ID: <!>)</p></div><span class="text-[10px] text-gray-500 font-mono"></span></div><div class="flex flex-wrap gap-1.5 mb-3 text-[10px] font-mono"><span class="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/50 text-emerald-300">📋 <!> Definition Props</span><span class="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/50 text-blue-300">⚙️ <!> Engines</span></div></div><div class="pt-3 border-t border-gray-700/50 flex items-center justify-between gap-2 mt-auto"><button type=button class="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow transition-all active:scale-95 flex items-center justify-center space-x-1"><span>▶️</span><span>Apply to Aircraft</span></button><button type=button class="py-1.5 px-3 bg-gray-700 hover:bg-gray-650 text-gray-200 text-xs font-medium rounded-lg transition-colors"title="Export as JSON">📋 Export</button><button type=button class="py-1.5 px-2.5 bg-red-950/60 hover:bg-red-900 border border-red-800/60 text-red-300 text-xs rounded-lg transition-colors"title="Delete Profile">🗑️`), _tmpl$10 = /* @__PURE__ */ template(`<div class="text-center py-20 text-gray-500 space-y-2"><div class=text-4xl>🌐</div><p class="text-sm font-medium">No Global Profiles saved yet.</p><p class="text-xs text-gray-600">Configure your preferred modules and settings, then click "Save Current Global" to create a snapshot.`), _tmpl$11 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 rounded bg-gray-900/60 border border-gray-700/40">⛽ Tank: <!>x`), _tmpl$12 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 rounded bg-gray-900/60 border border-gray-700/40">🔥 Burn: <!>x`), _tmpl$13 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 rounded bg-gray-900/60 border border-gray-700/40">📡 Radar: <!> NM`), _tmpl$14 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 rounded bg-gray-900/60 border border-gray-700/40">💥 Crash Abort: `), _tmpl$15 = /* @__PURE__ */ template(`<div class="flex flex-col justify-between bg-gray-800/80 hover:bg-gray-800 border border-gray-700/70 hover:border-indigo-500/50 rounded-xl p-4 transition-all duration-200 shadow-md"><div><div class="flex items-center justify-between pb-2 mb-2 border-b border-gray-700/60"><div><h4 class="font-bold text-white text-sm flex items-center space-x-2"><span>🌐</span><span></span></h4><p class="text-[10px] text-gray-400 font-mono mt-0.5">Active Modules: <b class=text-indigo-300> Enabled</b></p></div><span class="text-[10px] text-gray-500 font-mono"></span></div><div class="space-y-1.5 mb-3"><div class="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Module Status Matrix</div><div class="flex flex-wrap gap-1 text-[10px]"></div></div><div class="flex flex-wrap gap-1.5 mb-3 text-[10px] font-mono text-gray-400"></div></div><div class="pt-3 border-t border-gray-700/50 flex items-center justify-between gap-2 mt-auto"><button type=button class="flex-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow transition-all active:scale-95 flex items-center justify-center space-x-1"><span>▶️</span><span>Load & Apply Suite</span></button><button type=button class="py-1.5 px-3 bg-gray-700 hover:bg-gray-650 text-gray-200 text-xs font-medium rounded-lg transition-colors"title="Export as JSON">📋 Export</button><button type=button class="py-1.5 px-2.5 bg-red-950/60 hover:bg-red-900 border border-red-800/60 text-red-300 text-xs rounded-lg transition-colors"title="Delete Profile">🗑️`), _tmpl$16 = /* @__PURE__ */ template(`<span>`);
const PresetBrowserModal = (props) => {
  const [activeTab, setActiveTab] = createSignal(props.initialTab || "aircraft");
  const [aircraftProfiles, setAircraftProfiles] = createSignal([]);
  const [globalProfiles, setGlobalProfiles] = createSignal([]);
  const [searchTerm, setSearchTerm] = createSignal("");
  const [showSavePrompt, setShowSavePrompt] = createSignal(false);
  const [newProfileName, setNewProfileName] = createSignal("");
  const [newProfileNotes, setNewProfileNotes] = createSignal("");
  const [showImportPrompt, setShowImportPrompt] = createSignal(false);
  const [importJsonText, setImportJsonText] = createSignal("");
  const refreshProfiles = async () => {
    const acs = await ConfigurationManager.getAircraftProfiles();
    const gls = await ConfigurationManager.getGlobalProfiles();
    setAircraftProfiles(acs);
    setGlobalProfiles(gls);
  };
  onMount(() => {
    refreshProfiles();
  });
  const handleOpenSavePrompt = () => {
    const defaultName = ConfigurationManager.generateAutoName(activeTab());
    setNewProfileName(defaultName);
    setNewProfileNotes("");
    setShowSavePrompt(true);
  };
  const handleSaveCurrent = async () => {
    if (activeTab() === "aircraft") {
      const res = await ConfigurationManager.saveAircraftProfile(newProfileName(), newProfileNotes());
      if (res) {
        setShowSavePrompt(false);
        await refreshProfiles();
      }
    } else {
      const res = await ConfigurationManager.saveGlobalProfile(newProfileName(), newProfileNotes());
      if (res) {
        setShowSavePrompt(false);
        await refreshProfiles();
      }
    }
  };
  const handleApply = async (profile) => {
    if (profile.type === "aircraft") {
      await ConfigurationManager.applyAircraftProfile(profile);
    } else {
      await ConfigurationManager.applyGlobalProfile(profile);
    }
  };
  const handleDelete = async (id, type) => {
    await ConfigurationManager.deleteProfile(id, type);
    await refreshProfiles();
  };
  const handleExport = (profile) => {
    var _a, _b;
    const json = ConfigurationManager.exportProfileJson(profile);
    (_b = (_a = navigator.clipboard) == null ? void 0 : _a.writeText) == null ? void 0 : _b.call(_a, json);
    Notify.successNow(`Exported "${profile.name}" to clipboard as JSON!`);
  };
  const handleImportSubmit = async () => {
    if (!importJsonText().trim()) return;
    const res = await ConfigurationManager.importProfileJson(importJsonText());
    if (res) {
      setShowImportPrompt(false);
      setImportJsonText("");
      await refreshProfiles();
      setActiveTab(res.type);
    }
  };
  const filteredAircraftProfiles = () => {
    const q = searchTerm().trim().toLowerCase();
    if (!q) return aircraftProfiles();
    return aircraftProfiles().filter((p) => p.name.toLowerCase().includes(q) || p.aircraftName.toLowerCase().includes(q) || p.notes && p.notes.toLowerCase().includes(q));
  };
  const filteredGlobalProfiles = () => {
    const q = searchTerm().trim().toLowerCase();
    if (!q) return globalProfiles();
    return globalProfiles().filter((p) => p.name.toLowerCase().includes(q) || p.notes && p.notes.toLowerCase().includes(q) || p.summary.enabledModules.some((m) => m.toLowerCase().includes(q)));
  };
  return createComponent(Portal, {
    get mount() {
      return document.body;
    },
    get children() {
      var _el$ = _tmpl$4$2(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling, _el$6 = _el$3.nextSibling, _el$7 = _el$6.firstChild, _el$8 = _el$7.firstChild, _el$9 = _el$8.firstChild, _el$10 = _el$9.nextSibling, _el$11 = _el$10.nextSibling, _el$12 = _el$8.nextSibling, _el$13 = _el$12.firstChild, _el$14 = _el$13.nextSibling, _el$15 = _el$14.nextSibling, _el$16 = _el$7.nextSibling, _el$17 = _el$16.firstChild, _el$18 = _el$17.firstChild, _el$19 = _el$17.nextSibling, _el$20 = _el$19.firstChild, _el$21 = _el$20.nextSibling;
      _el$21.firstChild;
      var _el$23 = _el$19.nextSibling, _el$24 = _el$6.nextSibling, _el$27 = _el$24.nextSibling, _el$28 = _el$27.firstChild, _el$29 = _el$28.nextSibling;
      addEventListener(_el$5, "click", props.onClose, true);
      _el$8.$$click = () => setActiveTab("aircraft");
      insert(_el$11, () => aircraftProfiles().length);
      _el$12.$$click = () => setActiveTab("global");
      insert(_el$15, () => globalProfiles().length);
      _el$18.$$keyup = (e) => e.stopPropagation();
      _el$18.$$keydown = (e) => e.stopPropagation();
      _el$18.$$input = (e) => setSearchTerm(e.currentTarget.value);
      _el$19.$$click = handleOpenSavePrompt;
      insert(_el$21, () => activeTab() === "aircraft" ? "Aircraft" : "Global", null);
      _el$23.$$click = () => setShowImportPrompt(true);
      insert(_el$24, createComponent(Show, {
        get when() {
          return activeTab() === "aircraft";
        },
        get children() {
          return createComponent(Show, {
            get when() {
              return filteredAircraftProfiles().length > 0;
            },
            get fallback() {
              return _tmpl$5$2();
            },
            get children() {
              var _el$25 = _tmpl$$6();
              insert(_el$25, createComponent(For, {
                get each() {
                  return filteredAircraftProfiles();
                },
                children: (profile) => (() => {
                  var _el$60 = _tmpl$9$1(), _el$61 = _el$60.firstChild, _el$62 = _el$61.firstChild, _el$63 = _el$62.firstChild, _el$64 = _el$63.firstChild, _el$65 = _el$64.firstChild, _el$66 = _el$65.nextSibling, _el$67 = _el$64.nextSibling, _el$68 = _el$67.firstChild, _el$69 = _el$68.nextSibling, _el$70 = _el$69.nextSibling, _el$72 = _el$70.nextSibling;
                  _el$72.nextSibling;
                  var _el$73 = _el$63.nextSibling, _el$78 = _el$62.nextSibling, _el$79 = _el$78.firstChild, _el$80 = _el$79.firstChild, _el$82 = _el$80.nextSibling;
                  _el$82.nextSibling;
                  var _el$83 = _el$79.nextSibling, _el$84 = _el$83.firstChild, _el$86 = _el$84.nextSibling;
                  _el$86.nextSibling;
                  var _el$93 = _el$61.nextSibling, _el$94 = _el$93.firstChild, _el$95 = _el$94.nextSibling, _el$96 = _el$95.nextSibling;
                  insert(_el$66, () => profile.name);
                  insert(_el$69, () => profile.aircraftName);
                  insert(_el$67, () => profile.aircraftId, _el$72);
                  insert(_el$73, () => new Date(profile.createdAt).toLocaleDateString());
                  insert(_el$61, createComponent(Show, {
                    get when() {
                      return profile.notes;
                    },
                    get children() {
                      var _el$74 = _tmpl$6$2(), _el$75 = _el$74.firstChild, _el$77 = _el$75.nextSibling;
                      _el$77.nextSibling;
                      insert(_el$74, () => profile.notes, _el$77);
                      return _el$74;
                    }
                  }), _el$78);
                  insert(_el$79, () => profile.summary.definitionPropsCount, _el$82);
                  insert(_el$83, () => profile.summary.enginesCount, _el$86);
                  insert(_el$78, createComponent(Show, {
                    get when() {
                      return profile.summary.maxThrust;
                    },
                    get children() {
                      var _el$87 = _tmpl$7$2(), _el$88 = _el$87.firstChild, _el$90 = _el$88.nextSibling;
                      _el$90.nextSibling;
                      insert(_el$87, () => {
                        var _a;
                        return (_a = profile.summary.maxThrust) == null ? void 0 : _a.toLocaleString();
                      }, _el$90);
                      return _el$87;
                    }
                  }), null);
                  insert(_el$78, createComponent(Show, {
                    get when() {
                      return profile.summary.maxRPM;
                    },
                    get children() {
                      var _el$91 = _tmpl$8$2();
                      _el$91.firstChild;
                      insert(_el$91, () => {
                        var _a;
                        return (_a = profile.summary.maxRPM) == null ? void 0 : _a.toLocaleString();
                      }, null);
                      return _el$91;
                    }
                  }), null);
                  _el$94.$$click = () => handleApply(profile);
                  _el$95.$$click = () => handleExport(profile);
                  _el$96.$$click = () => handleDelete(profile.id, "aircraft");
                  return _el$60;
                })()
              }));
              return _el$25;
            }
          });
        }
      }), null);
      insert(_el$24, createComponent(Show, {
        get when() {
          return activeTab() === "global";
        },
        get children() {
          return createComponent(Show, {
            get when() {
              return filteredGlobalProfiles().length > 0;
            },
            get fallback() {
              return _tmpl$10();
            },
            get children() {
              var _el$26 = _tmpl$$6();
              insert(_el$26, createComponent(For, {
                get each() {
                  return filteredGlobalProfiles();
                },
                children: (profile) => (() => {
                  var _el$98 = _tmpl$15(), _el$99 = _el$98.firstChild, _el$100 = _el$99.firstChild, _el$101 = _el$100.firstChild, _el$102 = _el$101.firstChild, _el$103 = _el$102.firstChild, _el$104 = _el$103.nextSibling, _el$105 = _el$102.nextSibling, _el$106 = _el$105.firstChild, _el$107 = _el$106.nextSibling, _el$108 = _el$107.firstChild, _el$109 = _el$101.nextSibling, _el$114 = _el$100.nextSibling, _el$115 = _el$114.firstChild, _el$116 = _el$115.nextSibling, _el$117 = _el$114.nextSibling, _el$132 = _el$99.nextSibling, _el$133 = _el$132.firstChild, _el$134 = _el$133.nextSibling, _el$135 = _el$134.nextSibling;
                  insert(_el$104, () => profile.name);
                  insert(_el$107, () => profile.summary.enabledModules.length, _el$108);
                  insert(_el$109, () => new Date(profile.createdAt).toLocaleDateString());
                  insert(_el$99, createComponent(Show, {
                    get when() {
                      return profile.notes;
                    },
                    get children() {
                      var _el$110 = _tmpl$6$2(), _el$111 = _el$110.firstChild, _el$113 = _el$111.nextSibling;
                      _el$113.nextSibling;
                      insert(_el$110, () => profile.notes, _el$113);
                      return _el$110;
                    }
                  }), _el$114);
                  insert(_el$116, createComponent(For, {
                    get each() {
                      return Object.entries(profile.modules);
                    },
                    children: ([modId, enabled]) => (() => {
                      var _el$136 = _tmpl$16();
                      className(_el$136, `px-2 py-0.5 rounded-full font-mono font-medium ${enabled ? "bg-emerald-950/80 border border-emerald-700/60 text-emerald-300" : "bg-gray-900/80 border border-gray-700/50 text-gray-500 line-through"}`);
                      insert(_el$136, modId);
                      return _el$136;
                    })()
                  }));
                  insert(_el$117, createComponent(Show, {
                    get when() {
                      var _a;
                      return ((_a = profile.settings) == null ? void 0 : _a[GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier]) !== void 0;
                    },
                    get children() {
                      var _el$118 = _tmpl$11(), _el$119 = _el$118.firstChild, _el$121 = _el$119.nextSibling;
                      _el$121.nextSibling;
                      insert(_el$118, () => profile.settings[GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier], _el$121);
                      return _el$118;
                    }
                  }), null);
                  insert(_el$117, createComponent(Show, {
                    get when() {
                      var _a, _b;
                      return ((_a = profile.settings) == null ? void 0 : _a[GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier]) !== void 0 || ((_b = profile.settings) == null ? void 0 : _b.fuel_multiplier) !== void 0;
                    },
                    get children() {
                      var _el$122 = _tmpl$12(), _el$123 = _el$122.firstChild, _el$125 = _el$123.nextSibling;
                      _el$125.nextSibling;
                      insert(_el$122, () => {
                        var _a, _b;
                        return ((_a = profile.settings) == null ? void 0 : _a[GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier]) ?? ((_b = profile.settings) == null ? void 0 : _b.fuel_multiplier);
                      }, _el$125);
                      return _el$122;
                    }
                  }), null);
                  insert(_el$117, createComponent(Show, {
                    get when() {
                      var _a, _b;
                      return ((_a = profile.settings) == null ? void 0 : _a[GLOBAL_PROFILE_SETTING_KEYS.radarRange]) !== void 0 || ((_b = profile.settings) == null ? void 0 : _b.radar_range_nm) !== void 0;
                    },
                    get children() {
                      var _el$126 = _tmpl$13(), _el$127 = _el$126.firstChild, _el$129 = _el$127.nextSibling;
                      _el$129.nextSibling;
                      insert(_el$126, () => {
                        var _a, _b;
                        return ((_a = profile.settings) == null ? void 0 : _a[GLOBAL_PROFILE_SETTING_KEYS.radarRange]) ?? ((_b = profile.settings) == null ? void 0 : _b.radar_range_nm);
                      }, _el$129);
                      return _el$126;
                    }
                  }), null);
                  insert(_el$117, createComponent(Show, {
                    get when() {
                      var _a;
                      return ((_a = profile.settings) == null ? void 0 : _a[GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash]) !== void 0;
                    },
                    get children() {
                      var _el$130 = _tmpl$14();
                      _el$130.firstChild;
                      insert(_el$130, () => profile.settings[GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash] ? "Yes" : "No", null);
                      return _el$130;
                    }
                  }), null);
                  _el$133.$$click = () => handleApply(profile);
                  _el$134.$$click = () => handleExport(profile);
                  _el$135.$$click = () => handleDelete(profile.id, "global");
                  return _el$98;
                })()
              }));
              return _el$26;
            }
          });
        }
      }), null);
      addEventListener(_el$29, "click", props.onClose, true);
      insert(_el$2, createComponent(Show, {
        get when() {
          return showSavePrompt();
        },
        get children() {
          var _el$30 = _tmpl$2$3(), _el$31 = _el$30.firstChild, _el$32 = _el$31.firstChild, _el$33 = _el$32.firstChild, _el$34 = _el$33.firstChild, _el$36 = _el$34.nextSibling;
          _el$36.nextSibling;
          var _el$37 = _el$33.nextSibling, _el$38 = _el$32.nextSibling, _el$39 = _el$38.firstChild, _el$40 = _el$39.firstChild, _el$41 = _el$40.nextSibling, _el$42 = _el$39.nextSibling, _el$43 = _el$42.firstChild, _el$44 = _el$43.nextSibling, _el$45 = _el$38.nextSibling, _el$46 = _el$45.firstChild, _el$47 = _el$46.nextSibling;
          insert(_el$33, () => activeTab() === "aircraft" ? "Aircraft" : "Global", _el$36);
          _el$37.$$click = () => setShowSavePrompt(false);
          _el$41.$$input = (e) => setNewProfileName(e.currentTarget.value);
          _el$44.$$input = (e) => setNewProfileNotes(e.currentTarget.value);
          _el$46.$$click = () => setShowSavePrompt(false);
          _el$47.$$click = handleSaveCurrent;
          createRenderEffect(() => _el$41.value = newProfileName());
          createRenderEffect(() => _el$44.value = newProfileNotes());
          return _el$30;
        }
      }), null);
      insert(_el$2, createComponent(Show, {
        get when() {
          return showImportPrompt();
        },
        get children() {
          var _el$48 = _tmpl$3$3(), _el$49 = _el$48.firstChild, _el$50 = _el$49.firstChild, _el$51 = _el$50.firstChild, _el$52 = _el$51.nextSibling, _el$53 = _el$50.nextSibling, _el$54 = _el$53.firstChild, _el$55 = _el$54.nextSibling, _el$56 = _el$53.nextSibling, _el$57 = _el$56.firstChild, _el$58 = _el$57.nextSibling;
          _el$52.$$click = () => setShowImportPrompt(false);
          _el$55.$$input = (e) => setImportJsonText(e.currentTarget.value);
          _el$57.$$click = () => setShowImportPrompt(false);
          _el$58.$$click = handleImportSubmit;
          createRenderEffect(() => _el$58.disabled = !importJsonText().trim());
          createRenderEffect(() => _el$55.value = importJsonText());
          return _el$48;
        }
      }), null);
      createRenderEffect((_p$) => {
        var _v$ = `px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${activeTab() === "aircraft" ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50" : "text-gray-400 hover:text-gray-200"}`, _v$2 = `px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${activeTab() === "global" ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50" : "text-gray-400 hover:text-gray-200"}`;
        _v$ !== _p$.e && className(_el$8, _p$.e = _v$);
        _v$2 !== _p$.t && className(_el$12, _p$.t = _v$2);
        return _p$;
      }, {
        e: void 0,
        t: void 0
      });
      createRenderEffect(() => _el$18.value = searchTerm());
      return _el$;
    }
  });
};
delegateEvents(["click", "input", "keydown", "keyup"]);
var _tmpl$$5 = /* @__PURE__ */ template(`<div class="mt-4 space-y-3 font-sans"><h3 class="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2"><span class=text-amber-500>⛽</span>Fuel System Tuning</h3><div class="p-3.5 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-300/50 dark:border-amber-800/40 space-y-4"><button type=button class="w-full px-3 py-2 text-xs bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md transition-colors font-medium border border-gray-300/60 dark:border-gray-700/60">Reset Fuel to 1.0x Factory Defaults`);
function FuelSettingsPanel() {
  const [capacityMult, setCapacityMult] = createSignal(FuelEngine.capacityMultiplier);
  const [consumptionMult, setConsumptionMult] = createSignal(FuelEngine.consumptionMultiplier);
  const handleReset = () => {
    setCapacityMult(1);
    setConsumptionMult(1);
    FuelEngine.setCapacityMultiplier(1);
    FuelEngine.setConsumptionMultiplier(1);
    Notify.successNow("Fuel settings reset to 1.0x factory defaults");
  };
  return (() => {
    var _el$ = _tmpl$$5(), _el$2 = _el$.firstChild, _el$3 = _el$2.nextSibling, _el$4 = _el$3.firstChild;
    insert(_el$3, createComponent(Input, {
      type: "range",
      name: "capacity_multiplier",
      label: "Tank Capacity Multiplier",
      min: 0.5,
      max: 2,
      step: 0.05,
      get value() {
        return capacityMult();
      },
      onChange: (v) => {
        setCapacityMult(v);
        FuelEngine.setCapacityMultiplier(v);
      },
      notifyMode: "none",
      minLabel: "50% (Less)",
      maxLabel: "200% (More)",
      showLimits: true,
      comment: "Capacity Scale = Predefined Aircraft Tank × Multiplier",
      valueFormatter: (v) => `${(Number(v) * 100).toFixed(0)}% (${Number(v).toFixed(2)}x)`
    }), _el$4);
    insert(_el$3, createComponent(Input, {
      type: "range",
      name: "consumption_multiplier",
      label: "Fuel Burn Rate Multiplier",
      min: 0.2,
      max: 3,
      step: 0.05,
      get value() {
        return consumptionMult();
      },
      onChange: (v) => {
        setConsumptionMult(v);
        FuelEngine.setConsumptionMultiplier(v);
      },
      notifyMode: "none",
      minLabel: "20% (Eco)",
      maxLabel: "300% (Burn)",
      showLimits: true,
      comment: "Burn Rate Scale = Authentic Idle & Cruise Flow × Multiplier",
      valueFormatter: (v) => `${(Number(v) * 100).toFixed(0)}% (${Number(v).toFixed(2)}x)`
    }), _el$4);
    _el$4.$$click = handleReset;
    return _el$;
  })();
}
delegateEvents(["click"]);
var _tmpl$$4 = /* @__PURE__ */ template(`<div class="mt-4 space-y-3 font-sans"><h3 class="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2"><span class=text-blue-500>📍</span>Aircraft Markers Customization</h3><div class="p-3.5 rounded-lg bg-blue-50/60 dark:bg-blue-950/20 border border-blue-300/50 dark:border-blue-800/40 space-y-3"><button type=button class="w-full px-3 py-2 text-xs bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-md transition-colors font-medium border border-gray-300/60 dark:border-gray-700/60">Reset Colors to Defaults`);
function MarkersSettingsPanel() {
  const settings = MarkerEngine.settings;
  const [selfColor, setSelfColorState] = createSignal(settings.selfColor);
  const [otherColor, setOtherColorState] = createSignal(settings.otherColor);
  const [strokeColor, setStrokeColorState] = createSignal(settings.strokeColor);
  const handleReset = () => {
    setSelfColorState("#ffc107");
    setOtherColorState("#3155B1");
    setStrokeColorState("#ffffff");
    MarkerEngine.resetSettings();
    Notify.successNow("Marker colors reset to defaults");
  };
  return (() => {
    var _el$ = _tmpl$$4(), _el$2 = _el$.firstChild, _el$3 = _el$2.nextSibling, _el$4 = _el$3.firstChild;
    insert(_el$3, createComponent(Input, {
      type: "color",
      name: "marker_self_color",
      label: "Own Aircraft Marker Color",
      comment: "Silhouette fill color for your own aircraft on the navigation map",
      get value() {
        return selfColor();
      },
      onChange: (v) => {
        setSelfColorState(v);
        MarkerEngine.setSelfColor(v);
      },
      notifyMode: "none"
    }), _el$4);
    insert(_el$3, createComponent(Input, {
      type: "color",
      name: "marker_other_color",
      label: "Multiplayer Aircraft Marker Color",
      comment: "Silhouette fill color for other online pilots",
      get value() {
        return otherColor();
      },
      onChange: (v) => {
        setOtherColorState(v);
        MarkerEngine.setOtherColor(v);
      },
      notifyMode: "none"
    }), _el$4);
    insert(_el$3, createComponent(Input, {
      type: "color",
      name: "marker_stroke_color",
      label: "Marker Outline & Border Color",
      comment: "Silhouette stroke outline color for maximum contrast",
      get value() {
        return strokeColor();
      },
      onChange: (v) => {
        setStrokeColorState(v);
        MarkerEngine.setStrokeColor(v);
      },
      notifyMode: "none"
    }), _el$4);
    _el$4.$$click = handleReset;
    return _el$;
  })();
}
delegateEvents(["click"]);
var _tmpl$$3 = /* @__PURE__ */ template(`<div class="mt-4 space-y-3 font-sans"><h3 class="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2"><span class=text-emerald-500>📡</span>Cockpit Radar Instrument Settings</h3><div class="p-3.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-300/50 dark:border-emerald-800/40 space-y-3">`);
function RadarSettingsPanel() {
  const radarSettings = RadarEngine.settings;
  const [radarRange, setRadarRangeState] = createSignal(radarSettings.range);
  const [showLabels, setShowLabelsState] = createSignal(radarSettings.showLabels);
  const [sweepSpeed, setSweepSpeedState] = createSignal(radarSettings.sweepSpeed);
  const [showTraffic, setShowTrafficState] = createSignal(radarSettings.showTraffic);
  const [airborneOnly, setAirborneOnlyState] = createSignal(radarSettings.airborneTrafficOnly);
  const [blimpEffect, setBlimpEffectState] = createSignal(radarSettings.blimpEffect);
  const [blimpOpacity, setBlimpOpacityState] = createSignal(radarSettings.blimpOpacity || 0.9);
  const [showDestination, setShowDestinationState] = createSignal(radarSettings.showDestination);
  const [showAirports, setShowAirportsState] = createSignal(radarSettings.showAirports);
  const [showTerrainMap, setShowTerrainMapState] = createSignal(radarSettings.showTerrainMap);
  return (() => {
    var _el$ = _tmpl$$3(), _el$2 = _el$.firstChild, _el$3 = _el$2.nextSibling;
    insert(_el$3, createComponent(Input, {
      type: "range",
      name: "radar_range",
      label: "Radar Detection Range",
      min: 5,
      max: 100,
      step: 1,
      get value() {
        return radarRange();
      },
      onChange: (v) => {
        setRadarRangeState(v);
        RadarEngine.setRange(v);
      },
      notifyMode: "none",
      unit: "NM"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "range",
      name: "radar_sweep_speed",
      label: "Sweep Beam Period",
      min: 2,
      max: 10,
      step: 1,
      get value() {
        return sweepSpeed();
      },
      onChange: (v) => {
        setSweepSpeedState(v);
        RadarEngine.setSweepSpeed(v);
      },
      notifyMode: "none",
      unit: "s"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "range",
      name: "radar_blimp_opacity",
      label: "Blimp Target Opacity",
      comment: "Peak phosphor flash intensity or static transparency",
      min: 0.2,
      max: 1,
      step: 0.05,
      get value() {
        return blimpOpacity();
      },
      onChange: (v) => {
        setBlimpOpacityState(v);
        RadarEngine.setBlimpOpacity(v);
      },
      notifyMode: "none",
      valueFormatter: (v) => `${Math.round(Number(v) * 100)}%`
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_show_traffic",
      label: "Show Multiplayer Traffic",
      comment: "Display surrounding aircraft on cockpit radar screen",
      get value() {
        return showTraffic();
      },
      onChange: (v) => {
        setShowTrafficState(v);
        RadarEngine.setShowTraffic(v);
        Notify.successNow(`Radar Traffic ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_airborne_only",
      label: "Airborne Traffic Only",
      comment: "Filter out parked and ground taxiing aircraft to declutter radar",
      get value() {
        return airborneOnly();
      },
      onChange: (v) => {
        setAirborneOnlyState(v);
        RadarEngine.setAirborneTrafficOnly(v);
        Notify.successNow(`Airborne Only Filter ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_blimp_effect",
      label: "Sweep Phosphor Blimp Effect",
      comment: "Enable dynamic sweep decay effect. If disabled, blips remain clean and transparent",
      get value() {
        return blimpEffect();
      },
      onChange: (v) => {
        setBlimpEffectState(v);
        RadarEngine.setBlimpEffect(v);
        Notify.successNow(`Blimp Phosphor Effect ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_show_labels",
      label: "Show Traffic Callsigns",
      comment: "Display aircraft callsign tags next to multiplayer blips",
      get value() {
        return showLabels();
      },
      onChange: (v) => {
        setShowLabelsState(v);
        RadarEngine.setShowLabels(v);
        Notify.successNow(`Radar Callsigns ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_show_destination",
      label: "Show Destination on Radar",
      comment: "Display bearing vector line and arrival zone on cockpit radar",
      get value() {
        return showDestination();
      },
      onChange: (v) => {
        setShowDestinationState(v);
        RadarEngine.setShowDestination(v);
        Notify.successNow(`Radar Destination ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_show_airports",
      label: "Show Nearby Airports on Radar",
      comment: "Display surrounding GeoFS airfields and runways on radar",
      get value() {
        return showAirports();
      },
      onChange: (v) => {
        setShowAirportsState(v);
        RadarEngine.setShowAirports(v);
        Notify.successNow(`Radar Airports ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "radar_show_terrain_map",
      label: "Show Land & Sea Coastline Map",
      comment: "Display tactical dark land, ocean and coastline terrain overlay on radar",
      get value() {
        return showTerrainMap();
      },
      onChange: (v) => {
        setShowTerrainMapState(v);
        RadarEngine.setShowTerrainMap(v);
        Notify.successNow(`Radar Terrain Map ${v ? "enabled" : "disabled"}`);
      },
      notifyMode: "none"
    }), null);
    return _el$;
  })();
}
const log$4 = Logger.create("DeveloperEngine");
const _DeveloperEngine = class _DeveloperEngine {
  static async init() {
    if (this.isInitialized) return;
    this.isInitialized = true;
    const savedDebug = await Storage.get("dev_debug_mode");
    if (typeof savedDebug === "boolean") {
      this.debugMode = savedDebug;
      Logger.setDevMode(savedDebug);
    }
    const savedMaxLogs = await Storage.get("dev_max_logs");
    if (typeof savedMaxLogs === "number" && savedMaxLogs >= 100 && savedMaxLogs <= 1e4) {
      this.maxLogs = savedMaxLogs;
    }
    this.unbindLoggerListener = Logger.addListener((entry) => {
      this.recordLog(entry);
    });
    try {
      CoreEngine.instance.eventBus.on("module:error", (data) => {
        this.recordModuleError(data.moduleId, data.error);
      });
    } catch {
    }
    window.addEventListener("error", this.handleGlobalError);
    window.addEventListener("unhandledrejection", this.handleUnhandledRejection);
    window.addEventListener("beforeunload", this.handleBeforeUnload);
    this.startPerformanceMonitoring();
    log$4.info("Developer & Diagnostics Engine initialized.");
  }
  static getModuleErrorCount(moduleId) {
    return this.moduleErrors.get(moduleId.toLowerCase()) || 0;
  }
  static recordModuleError(moduleId, _error) {
    const key = moduleId.toLowerCase();
    const count = this.moduleErrors.get(key) || 0;
    this.moduleErrors.set(key, count + 1);
    this.notifyChange();
  }
  static clearModuleErrors(moduleId) {
    this.moduleErrors.delete(moduleId.toLowerCase());
    this.notifyChange();
  }
  static getModuleLogs(moduleId) {
    const target = moduleId.toLowerCase();
    return this.recentLogs.filter((l) => {
      const tag = l.tag.toLowerCase();
      const msg = l.message.toLowerCase();
      return tag === target || tag.includes(target) || target.includes(tag) || target === "career" && (tag.includes("career") || tag.includes("flightstate")) || target === "definitions" && tag.includes("definition") || target === "engines" && tag.includes("engine") && !tag.includes("market") && !tag.includes("transport") || target === "market" && tag.includes("market") || target === "transport" && tag.includes("transport") || target === "radar" && tag.includes("radar") || target === "fuel" && tag.includes("fuel") || target === "markers" && tag.includes("marker") || msg.includes(`[${target}]`);
    });
  }
  static triggerMockError(moduleId, message = "Simulated synthetic test exception") {
    const errorMsg = `[MOCK_EXCEPTION] ${message} in module ${moduleId}`;
    const syntheticStack = `Error: ${errorMsg}
    at DeveloperEngine.triggerMockError (DeveloperEngine.ts:180:12)
    at Object.test (DevSettingsPanel.tsx:210:9)`;
    log$4.error(`[${moduleId}] ${errorMsg}
${syntheticStack}`);
    this.recordModuleError(moduleId, errorMsg);
  }
  static isDebugMode() {
    return this.debugMode;
  }
  static setDebugMode(enabled) {
    this.debugMode = enabled;
    Logger.setDevMode(enabled);
    Storage.write("dev_debug_mode", enabled);
    this.notifyChange();
  }
  static getMaxLogs() {
    return this.maxLogs;
  }
  static setMaxLogs(limit) {
    const clamped = Math.max(100, Math.min(1e4, Math.round(limit)));
    this.maxLogs = clamped;
    Storage.write("dev_max_logs", clamped);
    if (this.recentLogs.length > clamped) {
      this.recentLogs = this.recentLogs.slice(-clamped);
    }
    this.notifyChange();
  }
  static addChangeListener(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  static notifyChange() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch {
      }
    }
  }
  static recordLog(entry) {
    this.recentLogs.push(entry);
    if (this.recentLogs.length > this.maxLogs) {
      this.recentLogs.shift();
    }
    if (entry.level === "error") {
      const tag = entry.tag.toLowerCase();
      let matchedModuleId = null;
      if (tag.includes("career") || tag.includes("flightstate")) matchedModuleId = "career";
      else if (tag.includes("market")) matchedModuleId = "market";
      else if (tag.includes("transport")) matchedModuleId = "transport";
      else if (tag.includes("radar")) matchedModuleId = "radar";
      else if (tag.includes("fuel")) matchedModuleId = "fuel";
      else if (tag.includes("marker")) matchedModuleId = "markers";
      else if (tag.includes("definition")) matchedModuleId = "definitions";
      else if (tag.includes("engine") && !tag.includes("developer")) matchedModuleId = "engines";
      else if (tag.includes("dev")) matchedModuleId = "developer";
      if (matchedModuleId) {
        const count = this.moduleErrors.get(matchedModuleId) || 0;
        this.moduleErrors.set(matchedModuleId, count + 1);
      }
    }
    this.notifyChange();
  }
  static getLogs() {
    return [...this.recentLogs];
  }
  static clearLogs() {
    this.recentLogs = [];
    this.bottleneckIncidents = [];
    this.frameDropCounter = 0;
    this.minFpsObserved = this.currentFps;
    this.notifyChange();
  }
  static saveCrashSnapshot(reason) {
    try {
      const data = {
        timestamp: Date.now(),
        timeStr: (/* @__PURE__ */ new Date()).toLocaleTimeString(),
        reason,
        logs: this.recentLogs.slice(-200)
      };
      localStorage.setItem(this.CRASH_CACHE_KEY, JSON.stringify(data));
    } catch {
    }
  }
  static getCrashCache() {
    try {
      const raw = localStorage.getItem(this.CRASH_CACHE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  static clearCrashCache() {
    try {
      localStorage.removeItem(this.CRASH_CACHE_KEY);
      this.notifyChange();
    } catch {
    }
  }
  static exportCrashCache(format = "json") {
    const cache = this.getCrashCache();
    if (!cache) return;
    let content = "";
    let mime = "application/json";
    let filename = `geofs-efi-crash-logs-${cache.timestamp}.${format}`;
    if (format === "json") {
      content = JSON.stringify(cache, null, 2);
    } else {
      mime = "text/plain";
      content = `GeoFS Flight Assistant - Crash / Shutdown Log Dump
`;
      content += `Timestamp: ${new Date(cache.timestamp).toISOString()} (${cache.timeStr})
`;
      content += `Reason: ${cache.reason || "Unknown"}
`;
      content += `Total Logs Captured: ${cache.logs.length}
`;
      content += `--------------------------------------------------------

`;
      cache.logs.forEach((l) => {
        content += `[${l.timeStr}] [${l.level.toUpperCase()}] [${l.tag}] ${l.message}
`;
      });
    }
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      log$4.error("Failed to export crash cache:", e);
    }
  }
  static startPerformanceMonitoring() {
    const tick = (now) => {
      this.frameCount++;
      const deltaMs = now - this.lastFrameTime;
      this.lastFrameTime = now;
      if (deltaMs > 85 && this.frameCount > 10) {
        this.frameDropCounter++;
        const instFps = Math.round(1e3 / deltaMs);
        const incident = {
          timestamp: Date.now(),
          timeStr: (/* @__PURE__ */ new Date()).toTimeString().split(" ")[0],
          deltaMs: Math.round(deltaMs),
          fps: instFps,
          description: `Stutter spike: frame took ${Math.round(deltaMs)}ms (~${instFps} FPS)`
        };
        this.bottleneckIncidents.push(incident);
        if (this.bottleneckIncidents.length > 25) this.bottleneckIncidents.shift();
      }
      if (now - this.lastFpsCheckTime >= 500) {
        const elapsed = (now - this.lastFpsCheckTime) / 1e3;
        this.currentFps = Math.round(this.frameCount / elapsed);
        this.frameCount = 0;
        this.lastFpsCheckTime = now;
        this.fpsSamples.push(this.currentFps);
        if (this.fpsSamples.length > 60) this.fpsSamples.shift();
        if (this.currentFps > 0 && this.currentFps < this.minFpsObserved) {
          this.minFpsObserved = this.currentFps;
        }
      }
      this.perfLoopHandle = requestAnimationFrame(tick);
    };
    this.perfLoopHandle = requestAnimationFrame(tick);
  }
  static getPerformanceStats() {
    const avg = this.fpsSamples.length > 0 ? Math.round(this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length) : this.currentFps;
    return {
      currentFps: this.currentFps,
      avgFps: avg,
      minFps: this.minFpsObserved,
      frameDrops: this.frameDropCounter,
      bottleneckCount: this.bottleneckIncidents.length,
      lastBottlenecks: [...this.bottleneckIncidents].reverse().slice(0, 10)
    };
  }
  static getActiveModulesInfo() {
    const core2 = CoreEngine.instance;
    if (!(core2 == null ? void 0 : core2.modules)) return [];
    try {
      const all = core2.modules.getAll();
      return all.map((m) => ({
        id: m.id,
        name: m.name,
        version: m.version,
        enabled: core2.modules.isEnabled(m.id)
      }));
    } catch {
      return [];
    }
  }
  static generateSnapshot() {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
    const win = typeof unsafeWindow !== "undefined" ? unsafeWindow : typeof window !== "undefined" ? window : globalThis;
    const geofs = win == null ? void 0 : win.geofs;
    const multiplayer = win == null ? void 0 : win.multiplayer;
    const aircraftInstance = (_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance;
    const lla = (aircraftInstance == null ? void 0 : aircraftInstance.llaLocation) ? [...aircraftInstance.llaLocation] : void 0;
    const core2 = CoreEngine.instance || (win == null ? void 0 : win.__efiCore);
    const registeredModules = [];
    const enabledModules = [];
    if ((_b = core2 == null ? void 0 : core2.modules) == null ? void 0 : _b.getAll) {
      try {
        const all = core2.modules.getAll();
        for (const m of all) {
          registeredModules.push(m.id);
          if (core2.modules.isEnabled(m.id)) enabledModules.push(m.id);
        }
      } catch {
      }
    }
    let totalUsers = 0;
    let visibleUsers = 0;
    if (multiplayer == null ? void 0 : multiplayer.users) totalUsers = Object.keys(multiplayer.users).length;
    if (multiplayer == null ? void 0 : multiplayer.visibleUsers) visibleUsers = Object.keys(multiplayer.visibleUsers).length;
    const groundSpeed = ((_d = (_c = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _c.values) == null ? void 0 : _d.groundSpeed) || 0;
    const groundSpeedKts = Math.round(groundSpeed * 1.94384);
    const altitudeFt = Math.round((((_f = (_e = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _e.values) == null ? void 0 : _f.altitude) || 0) * 3.28084);
    const heading = Math.round(((_h = (_g = geofs == null ? void 0 : geofs.animation) == null ? void 0 : _g.values) == null ? void 0 : _h.heading) || 0);
    return {
      meta: {
        appName: "GeoFS Enhanced Flight Interface",
        version: "1.0.0-beta.4",
        exportTime: (/* @__PURE__ */ new Date()).toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      },
      environment: {
        geofsVersion: (geofs == null ? void 0 : geofs.version) || "v4",
        aircraft: {
          id: ((_i = aircraftInstance == null ? void 0 : aircraftInstance.aircraftRecord) == null ? void 0 : _i.id) || (aircraftInstance == null ? void 0 : aircraftInstance.aircraftId),
          name: ((_j = aircraftInstance == null ? void 0 : aircraftInstance.aircraftRecord) == null ? void 0 : _j.name) || ((_l = (_k = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _k.instance) == null ? void 0 : _l.name),
          lla,
          heading,
          groundSpeedKts,
          altitudeFt,
          fps: geofs == null ? void 0 : geofs.fps
        },
        multiplayer: {
          totalUsers,
          visibleUsers
        },
        display: {
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio
        }
      },
      performance: this.getPerformanceStats(),
      modules: {
        registered: registeredModules,
        enabled: enabledModules
      },
      recentLogs: this.getLogs()
    };
  }
  static getDiagnosticJson(pretty = true) {
    const snap = this.generateSnapshot();
    return JSON.stringify(snap, null, pretty ? 2 : 0);
  }
  static async copyDiagnosticJson() {
    try {
      const json = this.getDiagnosticJson(true);
      await navigator.clipboard.writeText(json);
      return true;
    } catch (e) {
      log$4.error("Failed to copy diagnostic JSON:", e);
      return false;
    }
  }
  static downloadDiagnosticDump() {
    try {
      const json = this.getDiagnosticJson(true);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const timestamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
      a.href = url;
      a.download = `geofs-efi-diagnostics-${timestamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      log$4.error("Failed to download diagnostic dump:", e);
    }
  }
  static destroy() {
    if (this.perfLoopHandle !== null) {
      cancelAnimationFrame(this.perfLoopHandle);
      this.perfLoopHandle = null;
    }
    if (this.unbindLoggerListener) {
      this.unbindLoggerListener();
      this.unbindLoggerListener = null;
    }
    window.removeEventListener("error", this.handleGlobalError);
    window.removeEventListener("unhandledrejection", this.handleUnhandledRejection);
    window.removeEventListener("beforeunload", this.handleBeforeUnload);
    this.isInitialized = false;
  }
};
__publicField(_DeveloperEngine, "isInitialized", false);
__publicField(_DeveloperEngine, "debugMode", false);
__publicField(_DeveloperEngine, "maxLogs", 500);
__publicField(_DeveloperEngine, "recentLogs", []);
__publicField(_DeveloperEngine, "bottleneckIncidents", []);
__publicField(_DeveloperEngine, "listeners", /* @__PURE__ */ new Set());
// Performance tracking
__publicField(_DeveloperEngine, "frameCount", 0);
__publicField(_DeveloperEngine, "lastFrameTime", performance.now());
__publicField(_DeveloperEngine, "lastFpsCheckTime", performance.now());
__publicField(_DeveloperEngine, "currentFps", 60);
__publicField(_DeveloperEngine, "fpsSamples", []);
__publicField(_DeveloperEngine, "minFpsObserved", 60);
__publicField(_DeveloperEngine, "frameDropCounter", 0);
__publicField(_DeveloperEngine, "perfLoopHandle", null);
__publicField(_DeveloperEngine, "unbindLoggerListener", null);
__publicField(_DeveloperEngine, "moduleErrors", /* @__PURE__ */ new Map());
// Crash & Session cache management (localStorage)
__publicField(_DeveloperEngine, "CRASH_CACHE_KEY", "efi_crash_log_cache");
__publicField(_DeveloperEngine, "handleBeforeUnload", () => {
  _DeveloperEngine.saveCrashSnapshot("Window beforeunload (Normal Shutdown / Refresh)");
});
__publicField(_DeveloperEngine, "handleGlobalError", (event) => {
  var _a;
  const timeStr = (/* @__PURE__ */ new Date()).toTimeString().split(" ")[0];
  const message = ((_a = event.error) == null ? void 0 : _a.stack) || event.message || "Unknown error";
  const fullMsg = `${event.filename ? `${event.filename}:${event.lineno}:${event.colno} - ` : ""}${message}`;
  _DeveloperEngine.recordLog({
    id: Math.random().toString(36).substring(2, 9),
    timestamp: Date.now(),
    timeStr,
    level: "error",
    tag: "GlobalRuntime",
    message: fullMsg
  });
  _DeveloperEngine.saveCrashSnapshot(`Runtime Exception: ${fullMsg}`);
});
__publicField(_DeveloperEngine, "handleUnhandledRejection", (event) => {
  const timeStr = (/* @__PURE__ */ new Date()).toTimeString().split(" ")[0];
  const reason = event.reason instanceof Error ? `${event.reason.message}
${event.reason.stack}` : String(event.reason);
  _DeveloperEngine.recordLog({
    id: Math.random().toString(36).substring(2, 9),
    timestamp: Date.now(),
    timeStr,
    level: "error",
    tag: "UnhandledPromise",
    message: reason
  });
  _DeveloperEngine.saveCrashSnapshot(`Unhandled Promise Rejection: ${reason}`);
});
let DeveloperEngine = _DeveloperEngine;
var _tmpl$$2 = /* @__PURE__ */ template(`<span class="bg-rose-950/80 text-rose-400 border border-rose-800 px-1.5 py-0.2 rounded text-[9px] font-bold">ERROR`), _tmpl$2$2 = /* @__PURE__ */ template(`<span class="bg-amber-950/80 text-amber-400 border border-amber-800 px-1.5 py-0.2 rounded text-[9px] font-bold">WARN`), _tmpl$3$2 = /* @__PURE__ */ template(`<span class="bg-blue-950/80 text-blue-400 border border-blue-800 px-1.5 py-0.2 rounded text-[9px] font-bold">INFO`), _tmpl$4$1 = /* @__PURE__ */ template(`<span class="bg-gray-800 text-gray-400 border border-gray-700 px-1.5 py-0.2 rounded text-[9px] font-bold">DEBUG`), _tmpl$5$1 = /* @__PURE__ */ template(`<span class="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-900/60 text-rose-300 border border-rose-700/60 flex items-center gap-1 animate-pulse"><span>⚠️</span><span> Errors Logged`), _tmpl$6$1 = /* @__PURE__ */ template(`<div class="fixed inset-0 z-[100000] flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-fade-in font-sans"><div class="bg-gray-900 border border-gray-700/80 rounded-2xl w-[94vw] max-w-4xl h-[88vh] flex flex-col shadow-2xl overflow-hidden text-gray-100"><div class="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 border-b border-gray-800"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-xl shadow-lg">🔍</div><div><div class="flex items-center gap-2"><h3 class="font-bold text-white text-base">Module Diagnostics: </h3><span class="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-gray-800 text-gray-300 border border-gray-700"></span></div><p class="text-xs text-gray-400">Isolated runtime trace, exception stream and call stacks for this module</p></div></div><button type=button class="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors"title="Close Diagnostics">✕</button></div><div class="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-gray-800/40 border-b border-gray-800 text-xs"><div class="flex items-center gap-1.5"><button type=button>All Logs (<!>)</button><button type=button>Errors Only (<!>)</button><button type=button>Warnings & Errors (<!>)</button></div><div class="flex items-center gap-2"><input type=text placeholder="Search module log text..."class="px-3 py-1 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 w-44"><button type=button class="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800/80 font-bold transition-all"title="Dispatches a synthetic mock exception for testing">🧪 Trigger Mock Error</button><button type=button class="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium transition-all">Clear Errors</button><button type=button class="px-2.5 py-1 rounded-lg bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 font-medium transition-all">Export JSON</button></div></div><div class="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-950 font-mono text-xs"></div><div class="px-6 py-3 bg-gray-950 border-t border-gray-800 flex justify-between items-center text-xs text-gray-400"><span>Showing <!> of <!> module entries</span><button type=button class="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg font-semibold transition-colors">Close`), _tmpl$7$1 = /* @__PURE__ */ template(`<div class="text-center py-20 text-gray-500 space-y-2"><div class=text-3xl>🛡️</div><p class=font-medium>No log entries found matching criteria for module <!>.</p><p class="text-[11px] text-gray-600">The module is running without any isolated diagnostic incidents.`), _tmpl$8$1 = /* @__PURE__ */ template(`<div><div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="text-gray-500 font-mono text-[10px]">[<!>]</span><span class="text-indigo-400 font-bold">[<!>]</span></div><span class="text-gray-600 text-[9px] font-mono"></span></div><div class="whitespace-pre-wrap break-all pl-1 leading-relaxed">`);
function FilteredWatchlogModal(props) {
  const [filterLevel, setFilterLevel] = createSignal("all");
  const [searchQuery, setSearchQuery] = createSignal("");
  const [logs, setLogs] = createSignal([]);
  const [errorCount, setErrorCount] = createSignal(0);
  const refresh = () => {
    setLogs(DeveloperEngine.getModuleLogs(props.moduleId));
    setErrorCount(DeveloperEngine.getModuleErrorCount(props.moduleId));
  };
  onMount(() => {
    refresh();
    const unbind = DeveloperEngine.addChangeListener(refresh);
    onCleanup(unbind);
  });
  const filteredLogs = () => {
    let list = logs();
    if (filterLevel() === "errors") {
      list = list.filter((l) => l.level === "error");
    } else if (filterLevel() === "warnings") {
      list = list.filter((l) => l.level === "warn" || l.level === "error");
    }
    const q = searchQuery().trim().toLowerCase();
    if (q) {
      list = list.filter((l) => l.message.toLowerCase().includes(q) || l.tag.toLowerCase().includes(q));
    }
    return list;
  };
  const getLevelBadge = (level) => {
    switch (level) {
      case "error":
        return _tmpl$$2();
      case "warn":
        return _tmpl$2$2();
      case "info":
        return _tmpl$3$2();
      default:
        return _tmpl$4$1();
    }
  };
  const handleExportJson = () => {
    const dataStr = JSON.stringify(filteredLogs(), null, 2);
    const blob = new Blob([dataStr], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `module_logs_${props.moduleId}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Notify.successNow(`Exported ${filteredLogs().length} logs for ${props.moduleName}`);
  };
  const handleTriggerTestError = () => {
    DeveloperEngine.triggerMockError(props.moduleId, `Manual diagnostic check on ${props.moduleName}`);
    Notify.warning(`Triggered mock exception in ${props.moduleName}`, "Diagnostics");
  };
  const handleClearErrors = () => {
    DeveloperEngine.clearModuleErrors(props.moduleId);
    Notify.infoNow(`Cleared error counter for ${props.moduleName}`);
  };
  return (() => {
    var _el$5 = _tmpl$6$1(), _el$6 = _el$5.firstChild, _el$7 = _el$6.firstChild, _el$8 = _el$7.firstChild, _el$9 = _el$8.firstChild, _el$10 = _el$9.nextSibling, _el$11 = _el$10.firstChild, _el$12 = _el$11.firstChild;
    _el$12.firstChild;
    var _el$14 = _el$12.nextSibling, _el$19 = _el$8.nextSibling, _el$20 = _el$7.nextSibling, _el$21 = _el$20.firstChild, _el$22 = _el$21.firstChild, _el$23 = _el$22.firstChild, _el$25 = _el$23.nextSibling;
    _el$25.nextSibling;
    var _el$26 = _el$22.nextSibling, _el$27 = _el$26.firstChild, _el$29 = _el$27.nextSibling;
    _el$29.nextSibling;
    var _el$30 = _el$26.nextSibling, _el$31 = _el$30.firstChild, _el$33 = _el$31.nextSibling;
    _el$33.nextSibling;
    var _el$34 = _el$21.nextSibling, _el$35 = _el$34.firstChild, _el$36 = _el$35.nextSibling, _el$37 = _el$36.nextSibling, _el$38 = _el$37.nextSibling, _el$39 = _el$20.nextSibling, _el$40 = _el$39.nextSibling, _el$41 = _el$40.firstChild, _el$42 = _el$41.firstChild, _el$45 = _el$42.nextSibling, _el$43 = _el$45.nextSibling, _el$46 = _el$43.nextSibling;
    _el$46.nextSibling;
    var _el$47 = _el$41.nextSibling;
    insert(_el$12, () => props.moduleName, null);
    insert(_el$14, () => props.moduleId);
    insert(_el$11, createComponent(Show, {
      get when() {
        return errorCount() > 0;
      },
      get children() {
        var _el$15 = _tmpl$5$1(), _el$16 = _el$15.firstChild, _el$17 = _el$16.nextSibling, _el$18 = _el$17.firstChild;
        insert(_el$17, errorCount, _el$18);
        return _el$15;
      }
    }), null);
    addEventListener(_el$19, "click", props.onClose, true);
    _el$22.$$click = () => setFilterLevel("all");
    insert(_el$22, () => logs().length, _el$25);
    _el$26.$$click = () => setFilterLevel("errors");
    insert(_el$26, () => logs().filter((l) => l.level === "error").length, _el$29);
    _el$30.$$click = () => setFilterLevel("warnings");
    insert(_el$30, () => logs().filter((l) => l.level === "warn" || l.level === "error").length, _el$33);
    _el$35.addEventListener("keypress", (e) => e.stopPropagation());
    _el$35.$$keyup = (e) => e.stopPropagation();
    _el$35.$$keydown = (e) => e.stopPropagation();
    _el$35.$$input = (e) => setSearchQuery(e.currentTarget.value);
    _el$36.$$click = handleTriggerTestError;
    _el$37.$$click = handleClearErrors;
    _el$38.$$click = handleExportJson;
    insert(_el$39, createComponent(Show, {
      get when() {
        return filteredLogs().length > 0;
      },
      get fallback() {
        return (() => {
          var _el$48 = _tmpl$7$1(), _el$49 = _el$48.firstChild, _el$50 = _el$49.nextSibling, _el$51 = _el$50.firstChild, _el$53 = _el$51.nextSibling;
          _el$53.nextSibling;
          insert(_el$50, () => props.moduleId, _el$53);
          return _el$48;
        })();
      },
      get children() {
        return createComponent(For, {
          get each() {
            return filteredLogs();
          },
          children: (logEntry) => (() => {
            var _el$54 = _tmpl$8$1(), _el$55 = _el$54.firstChild, _el$56 = _el$55.firstChild, _el$57 = _el$56.firstChild, _el$58 = _el$57.firstChild, _el$60 = _el$58.nextSibling;
            _el$60.nextSibling;
            var _el$61 = _el$57.nextSibling, _el$62 = _el$61.firstChild, _el$64 = _el$62.nextSibling;
            _el$64.nextSibling;
            var _el$65 = _el$56.nextSibling, _el$66 = _el$55.nextSibling;
            insert(_el$57, () => logEntry.timeStr, _el$60);
            insert(_el$56, () => getLevelBadge(logEntry.level), _el$61);
            insert(_el$61, () => logEntry.tag, _el$64);
            insert(_el$65, () => logEntry.id);
            insert(_el$66, () => logEntry.message);
            createRenderEffect(() => className(_el$54, `p-2.5 rounded-lg border text-[11px] space-y-1.5 transition-all ${logEntry.level === "error" ? "bg-rose-950/20 border-rose-900/60 text-rose-200" : logEntry.level === "warn" ? "bg-amber-950/20 border-amber-900/60 text-amber-200" : "bg-gray-900/70 border-gray-800 text-gray-300"}`));
            return _el$54;
          })()
        });
      }
    }));
    insert(_el$41, () => filteredLogs().length, _el$45);
    insert(_el$41, () => logs().length, _el$46);
    addEventListener(_el$47, "click", props.onClose, true);
    createRenderEffect((_p$) => {
      var _v$ = `px-2.5 py-1 rounded-lg font-bold transition-all ${filterLevel() === "all" ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$2 = `px-2.5 py-1 rounded-lg font-bold transition-all ${filterLevel() === "errors" ? "bg-rose-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"}`, _v$3 = `px-2.5 py-1 rounded-lg font-bold transition-all ${filterLevel() === "warnings" ? "bg-amber-600 text-white" : "bg-gray-800 text-gray-400 hover:text-white"}`;
      _v$ !== _p$.e && className(_el$22, _p$.e = _v$);
      _v$2 !== _p$.t && className(_el$26, _p$.t = _v$2);
      _v$3 !== _p$.a && className(_el$30, _p$.a = _v$3);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    });
    createRenderEffect(() => _el$35.value = searchQuery());
    return _el$5;
  })();
}
delegateEvents(["click", "input", "keydown", "keyup"]);
var _tmpl$$1 = /* @__PURE__ */ template(`<div class="p-2.5 rounded bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2"><span class="text-rose-500 font-bold">⚠️</span><div class="space-y-1 flex-1"><span class="font-semibold block"> performance spike(s) detected during this session:</span><ul class="list-disc pl-4 space-y-0.5 text-[11px]">`), _tmpl$2$1 = /* @__PURE__ */ template(`<div class="pt-2 border-t border-indigo-200/70 dark:border-indigo-900/50 space-y-2"><div class="flex items-center gap-2"><select class="px-2 py-1 text-xs rounded bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 font-sans"><option value=all>All Levels</option><option value=error>Errors Only</option><option value=warn>Warnings</option><option value=info>Info</option><option value=debug>Debug</option></select><input type=text placeholder="Search logs..."class="flex-1 px-2.5 py-1 text-xs rounded bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 font-sans focus:outline-none focus:border-indigo-500"></div><div class="h-64 overflow-y-auto rounded-lg bg-gray-950 p-2.5 text-[11px] font-mono border border-gray-800 space-y-1.5 shadow-inner select-text custom-scrollbar">`), _tmpl$3$1 = /* @__PURE__ */ template(`<div class="mt-4 space-y-4 font-sans text-gray-800 dark:text-gray-200"><h3 class="font-semibold text-gray-900 dark:text-white text-sm flex items-center gap-2"><span class=text-indigo-500>🛠️</span>Developer & Diagnostics</h3><div class="p-3.5 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-800/40 space-y-4"><div class="grid grid-cols-4 gap-2 pt-1"><div class="p-2 rounded bg-white/70 dark:bg-gray-800/60 border border-indigo-100 dark:border-gray-700/60 text-center"><span class="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 block tracking-wider">Current FPS</span><span></span></div><div class="p-2 rounded bg-white/70 dark:bg-gray-800/60 border border-indigo-100 dark:border-gray-700/60 text-center"><span class="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 block tracking-wider">Avg FPS</span><span></span></div><div class="p-2 rounded bg-white/70 dark:bg-gray-800/60 border border-indigo-100 dark:border-gray-700/60 text-center"><span class="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 block tracking-wider">Min FPS</span><span></span></div><div class="p-2 rounded bg-white/70 dark:bg-gray-800/60 border border-indigo-100 dark:border-gray-700/60 text-center"><span class="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 block tracking-wider">Frame Drops</span><span></span></div></div><div class="p-3 rounded-lg bg-gray-900/50 border border-indigo-900/40 space-y-2"><div class="flex items-center justify-between text-xs"><span class="font-bold text-gray-300 flex items-center gap-1.5"><span>📦</span> Active Engine Modules (<!>/<!>)</span></div><div class="grid grid-cols-2 gap-1.5"></div></div><div class="grid grid-cols-2 gap-2 pt-1"><button type=button class="px-3 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-colors font-medium flex items-center justify-center gap-1.5 shadow-sm active:scale-95"><span>📋</span> Copy Diagnostic JSON</button><button type=button class="px-3 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-md transition-colors font-medium flex items-center justify-center gap-1.5 shadow-sm active:scale-95"><span>💾</span> Download Dump (.json)</button><button type=button class="px-3 py-2 text-xs bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md transition-colors font-medium flex items-center justify-center gap-1.5 border border-gray-300 dark:border-gray-700 active:scale-95"><span></span> </button><button type=button class="px-3 py-2 text-xs bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md transition-colors font-medium flex items-center justify-center gap-1.5 border border-gray-300 dark:border-gray-700 active:scale-95"><span>🗑️</span> Clear Logs`), _tmpl$4 = /* @__PURE__ */ template(`<li><span class="font-mono text-gray-500 dark:text-gray-400">[<!>]</span> `), _tmpl$5 = /* @__PURE__ */ template(`<button type=button class="flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/80 text-[10px] font-bold animate-pulse transition-colors"><span>⚠️</span><span>`), _tmpl$6 = /* @__PURE__ */ template(`<div class="flex items-center justify-between px-2 py-1.5 rounded bg-gray-950/60 border border-gray-800 text-[11px] font-mono hover:border-gray-700 transition-colors"><div class="flex items-center gap-1.5 truncate"><span></span><span class="text-gray-200 truncate"></span></div><div class="flex items-center gap-1.5 shrink-0 ml-1"><button type=button class="text-[9px] text-gray-500 hover:text-indigo-300 font-mono transition-colors"title="View Module Diagnostic Logs">[Trace]</button><span class="text-[9px] text-gray-500">v`), _tmpl$7 = /* @__PURE__ */ template(`<div class="p-3 rounded-lg bg-amber-950/30 border border-amber-800/50 space-y-2 text-xs"><div class="flex items-center justify-between"><span class="font-bold text-amber-300 flex items-center gap-1.5"><span>🛡️</span> Crash/Shutdown Log Cache Available</span><span class="text-[10px] font-mono text-amber-400 bg-amber-900/50 px-2 py-0.5 rounded"> logs cached</span></div><p class="text-[11px] text-gray-400 truncate">Recorded at <!>: </p><div class="flex items-center gap-2 pt-1"><button type=button class="flex-1 px-2.5 py-1.5 rounded bg-amber-700 hover:bg-amber-600 text-white font-medium text-[11px] transition-colors flex items-center justify-center gap-1"><span>📥</span> Export JSON</button><button type=button class="flex-1 px-2.5 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-amber-200 border border-amber-700/60 font-medium text-[11px] transition-colors flex items-center justify-center gap-1"><span>📄</span> Export TXT</button><button type=button class="px-2.5 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-rose-300 border border-rose-800/60 font-medium text-[11px] transition-colors">Clear Cache`), _tmpl$8 = /* @__PURE__ */ template(`<div class="text-gray-500 text-center py-10">No logs matching criteria`), _tmpl$9 = /* @__PURE__ */ template(`<div class="leading-relaxed hover:bg-gray-900/70 px-2 py-1.5 rounded-md flex items-start gap-2 border border-gray-900/40"><span class="text-gray-500 shrink-0 select-none text-[10px]">[<!>]</span><span></span><span class="text-indigo-400 font-semibold shrink-0">[<!>]</span><span class="text-gray-200 flex-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">`);
function DevSettingsPanel() {
  const [debugMode, setDebugMode] = createSignal(DeveloperEngine.isDebugMode());
  const [maxLogs, setMaxLogs] = createSignal(DeveloperEngine.getMaxLogs());
  const [stats, setStats] = createSignal(DeveloperEngine.getPerformanceStats());
  const [logs, setLogs] = createSignal(DeveloperEngine.getLogs());
  const [modulesList, setModulesList] = createSignal(DeveloperEngine.getActiveModulesInfo());
  const [crashCache, setCrashCache] = createSignal(DeveloperEngine.getCrashCache());
  const [showLogViewer, setShowLogViewer] = createSignal(false);
  const [selectedLevel, setSelectedLevel] = createSignal("all");
  const [searchQuery, setSearchQuery] = createSignal("");
  const [inspectingModule, setInspectingModule] = createSignal(null);
  let timerHandle = null;
  onMount(() => {
    timerHandle = window.setInterval(() => {
      setStats(DeveloperEngine.getPerformanceStats());
      setModulesList(DeveloperEngine.getActiveModulesInfo());
      setCrashCache(DeveloperEngine.getCrashCache());
    }, 500);
    const unbind = DeveloperEngine.addChangeListener(() => {
      setDebugMode(DeveloperEngine.isDebugMode());
      setMaxLogs(DeveloperEngine.getMaxLogs());
      setStats(DeveloperEngine.getPerformanceStats());
      setLogs(DeveloperEngine.getLogs());
      setModulesList(DeveloperEngine.getActiveModulesInfo());
      setCrashCache(DeveloperEngine.getCrashCache());
    });
    onCleanup(() => {
      if (timerHandle !== null) clearInterval(timerHandle);
      unbind();
    });
  });
  const handleCopy = async () => {
    const success = await DeveloperEngine.copyDiagnosticJson();
    if (success) {
      Notify.successNow("Diagnostic report copied to clipboard!");
    } else {
      Notify.errorNow("Failed to copy diagnostic report to clipboard.");
    }
  };
  const handleDownload = () => {
    DeveloperEngine.downloadDiagnosticDump();
    Notify.successNow("Diagnostic JSON dump downloaded.");
  };
  const handleClearLogs = () => {
    DeveloperEngine.clearLogs();
    setLogs([]);
    Notify.successNow("Watch logs and bottleneck history cleared.");
  };
  const handleMaxLogsChange = (v) => {
    setMaxLogs(v);
    DeveloperEngine.setMaxLogs(v);
  };
  const handleExportCacheJson = () => {
    DeveloperEngine.exportCrashCache("json");
    Notify.successNow("Crash cache exported as JSON.");
  };
  const handleExportCacheTxt = () => {
    DeveloperEngine.exportCrashCache("txt");
    Notify.successNow("Crash cache exported as text.");
  };
  const handleClearCrashCache = () => {
    DeveloperEngine.clearCrashCache();
    setCrashCache(null);
    Notify.successNow("Crash log cache cleared.");
  };
  const filteredLogs = () => {
    let list = logs();
    const level = selectedLevel();
    if (level !== "all") {
      list = list.filter((item) => item.level === level);
    }
    const q = searchQuery().trim().toLowerCase();
    if (q) {
      list = list.filter((item) => item.tag.toLowerCase().includes(q) || item.message.toLowerCase().includes(q) || item.timeStr.includes(q));
    }
    return list.slice().reverse();
  };
  const getFpsColor = (fps) => {
    if (fps >= 45) return "text-emerald-500 dark:text-emerald-400";
    if (fps >= 25) return "text-amber-500 dark:text-amber-400";
    return "text-rose-500 dark:text-rose-400";
  };
  return (() => {
    var _el$ = _tmpl$3$1(), _el$2 = _el$.firstChild, _el$3 = _el$2.nextSibling, _el$4 = _el$3.firstChild, _el$5 = _el$4.firstChild, _el$6 = _el$5.firstChild, _el$7 = _el$6.nextSibling, _el$8 = _el$5.nextSibling, _el$9 = _el$8.firstChild, _el$10 = _el$9.nextSibling, _el$11 = _el$8.nextSibling, _el$12 = _el$11.firstChild, _el$13 = _el$12.nextSibling, _el$14 = _el$11.nextSibling, _el$15 = _el$14.firstChild, _el$16 = _el$15.nextSibling, _el$23 = _el$4.nextSibling, _el$24 = _el$23.firstChild, _el$25 = _el$24.firstChild, _el$26 = _el$25.firstChild, _el$27 = _el$26.nextSibling, _el$30 = _el$27.nextSibling, _el$28 = _el$30.nextSibling, _el$31 = _el$28.nextSibling;
    _el$31.nextSibling;
    var _el$32 = _el$24.nextSibling, _el$33 = _el$23.nextSibling, _el$34 = _el$33.firstChild, _el$35 = _el$34.nextSibling, _el$36 = _el$35.nextSibling, _el$37 = _el$36.firstChild;
    _el$37.nextSibling;
    var _el$39 = _el$36.nextSibling;
    insert(_el$3, createComponent(Input, {
      type: "boolean",
      name: "dev_debug_mode",
      label: "Verbose Debug Logging",
      get value() {
        return debugMode();
      },
      onChange: (v) => {
        setDebugMode(v);
        DeveloperEngine.setDebugMode(v);
      },
      notifyMode: "none",
      comment: "Enables high-resolution console debugging and real-time engine trace logs."
    }), _el$4);
    insert(_el$7, () => stats().currentFps);
    insert(_el$10, () => stats().avgFps);
    insert(_el$13, () => stats().minFps);
    insert(_el$16, () => stats().frameDrops);
    insert(_el$3, createComponent(Show, {
      get when() {
        return stats().bottleneckCount > 0;
      },
      get children() {
        var _el$17 = _tmpl$$1(), _el$18 = _el$17.firstChild, _el$19 = _el$18.nextSibling, _el$20 = _el$19.firstChild, _el$21 = _el$20.firstChild, _el$22 = _el$20.nextSibling;
        insert(_el$20, () => stats().bottleneckCount, _el$21);
        insert(_el$22, createComponent(For, {
          get each() {
            return stats().lastBottlenecks.slice(0, 3);
          },
          children: (b) => (() => {
            var _el$45 = _tmpl$4(), _el$46 = _el$45.firstChild, _el$47 = _el$46.firstChild, _el$49 = _el$47.nextSibling;
            _el$49.nextSibling;
            _el$46.nextSibling;
            insert(_el$46, () => b.timeStr, _el$49);
            insert(_el$45, () => b.description, null);
            return _el$45;
          })()
        }));
        return _el$17;
      }
    }), _el$23);
    insert(_el$25, () => modulesList().filter((m) => m.enabled).length, _el$30);
    insert(_el$25, () => modulesList().length, _el$31);
    insert(_el$32, createComponent(For, {
      get each() {
        return modulesList();
      },
      children: (m) => {
        const errorCount = () => DeveloperEngine.getModuleErrorCount(m.id);
        return (() => {
          var _el$51 = _tmpl$6(), _el$52 = _el$51.firstChild, _el$53 = _el$52.firstChild, _el$54 = _el$53.nextSibling, _el$55 = _el$52.nextSibling, _el$59 = _el$55.firstChild, _el$60 = _el$59.nextSibling;
          _el$60.firstChild;
          insert(_el$54, () => m.name);
          insert(_el$55, createComponent(Show, {
            get when() {
              return errorCount() > 0;
            },
            get children() {
              var _el$56 = _tmpl$5(), _el$57 = _el$56.firstChild, _el$58 = _el$57.nextSibling;
              _el$56.$$click = () => setInspectingModule({
                id: m.id,
                name: m.name
              });
              insert(_el$58, errorCount);
              createRenderEffect(() => setAttribute(_el$56, "title", `Click to inspect ${errorCount()} error(s) in ${m.name}`));
              return _el$56;
            }
          }), _el$59);
          _el$59.$$click = () => setInspectingModule({
            id: m.id,
            name: m.name
          });
          insert(_el$60, () => m.version, null);
          createRenderEffect((_p$) => {
            var _v$5 = `w-2 h-2 rounded-full shrink-0 ${m.enabled ? "bg-emerald-400 shadow-[0_0_6px_#34d399]" : "bg-gray-600"}`, _v$6 = m.name;
            _v$5 !== _p$.e && className(_el$53, _p$.e = _v$5);
            _v$6 !== _p$.t && setAttribute(_el$54, "title", _p$.t = _v$6);
            return _p$;
          }, {
            e: void 0,
            t: void 0
          });
          return _el$51;
        })();
      }
    }));
    insert(_el$3, createComponent(Input, {
      type: "range",
      name: "max_logs",
      label: "Log Buffer Limit",
      comment: "Maximum log entries retained in memory before rotating (100 - 10,000)",
      min: 100,
      max: 1e4,
      step: 100,
      get value() {
        return maxLogs();
      },
      onChange: (v) => handleMaxLogsChange(v),
      notifyMode: "none",
      unit: "lines",
      showLimits: true
    }), _el$33);
    insert(_el$3, createComponent(Show, {
      get when() {
        return crashCache();
      },
      children: (cache) => (() => {
        var _el$62 = _tmpl$7(), _el$63 = _el$62.firstChild, _el$64 = _el$63.firstChild, _el$65 = _el$64.nextSibling, _el$66 = _el$65.firstChild, _el$67 = _el$63.nextSibling, _el$68 = _el$67.firstChild, _el$70 = _el$68.nextSibling;
        _el$70.nextSibling;
        var _el$71 = _el$67.nextSibling, _el$72 = _el$71.firstChild, _el$73 = _el$72.nextSibling, _el$74 = _el$73.nextSibling;
        insert(_el$65, () => cache().logs.length, _el$66);
        insert(_el$67, () => cache().timeStr, _el$70);
        insert(_el$67, () => cache().reason || "Session termination", null);
        _el$72.$$click = handleExportCacheJson;
        _el$73.$$click = handleExportCacheTxt;
        _el$74.$$click = handleClearCrashCache;
        createRenderEffect(() => setAttribute(_el$67, "title", cache().reason));
        return _el$62;
      })()
    }), _el$33);
    _el$34.$$click = handleCopy;
    _el$35.$$click = handleDownload;
    _el$36.$$click = () => setShowLogViewer(!showLogViewer());
    insert(_el$37, () => showLogViewer() ? "🔼" : "👁️");
    insert(_el$36, (() => {
      var _c$ = memo(() => !!showLogViewer());
      return () => _c$() ? "Hide Watch Logs" : `Watch Logs (${logs().length})`;
    })(), null);
    _el$39.$$click = handleClearLogs;
    insert(_el$3, createComponent(Show, {
      get when() {
        return showLogViewer();
      },
      get children() {
        var _el$40 = _tmpl$2$1(), _el$41 = _el$40.firstChild, _el$42 = _el$41.firstChild, _el$43 = _el$42.nextSibling, _el$44 = _el$41.nextSibling;
        _el$42.$$keyup = (e) => e.stopPropagation();
        _el$42.$$keydown = (e) => e.stopPropagation();
        _el$42.addEventListener("change", (e) => setSelectedLevel(e.currentTarget.value));
        _el$43.addEventListener("keypress", (e) => e.stopPropagation());
        _el$43.$$keyup = (e) => e.stopPropagation();
        _el$43.$$keydown = (e) => e.stopPropagation();
        _el$43.$$input = (e) => setSearchQuery(e.currentTarget.value);
        insert(_el$44, createComponent(Show, {
          get when() {
            return filteredLogs().length > 0;
          },
          get fallback() {
            return _tmpl$8();
          },
          get children() {
            return createComponent(For, {
              get each() {
                return filteredLogs();
              },
              children: (entry) => {
                const badgeStyles = () => {
                  switch (entry.level) {
                    case "error":
                      return "bg-rose-950/80 text-rose-300 border border-rose-800/80 font-black";
                    case "warn":
                      return "bg-amber-950/80 text-amber-300 border border-amber-800/80 font-bold";
                    case "info":
                      return "bg-sky-950/80 text-sky-300 border border-sky-800/80";
                    case "debug":
                      return "bg-purple-950/80 text-purple-300 border border-purple-800/80";
                    default:
                      return "bg-gray-900 text-gray-300 border border-gray-700";
                  }
                };
                return (() => {
                  var _el$76 = _tmpl$9(), _el$77 = _el$76.firstChild, _el$78 = _el$77.firstChild, _el$80 = _el$78.nextSibling;
                  _el$80.nextSibling;
                  var _el$81 = _el$77.nextSibling, _el$82 = _el$81.nextSibling, _el$83 = _el$82.firstChild, _el$85 = _el$83.nextSibling;
                  _el$85.nextSibling;
                  var _el$86 = _el$82.nextSibling;
                  insert(_el$77, () => entry.timeStr, _el$80);
                  insert(_el$81, () => entry.level);
                  insert(_el$82, () => entry.tag, _el$85);
                  insert(_el$86, () => entry.message);
                  createRenderEffect(() => className(_el$81, `uppercase shrink-0 w-14 text-center text-[9px] px-1.5 py-0.5 rounded ${badgeStyles()}`));
                  return _el$76;
                })();
              }
            });
          }
        }));
        createRenderEffect(() => _el$42.value = selectedLevel());
        createRenderEffect(() => _el$43.value = searchQuery());
        return _el$40;
      }
    }), null);
    insert(_el$, createComponent(Show, {
      get when() {
        return inspectingModule();
      },
      children: (m) => createComponent(Portal, {
        get mount() {
          return document.body;
        },
        get children() {
          return createComponent(FilteredWatchlogModal, {
            get moduleId() {
              return m().id;
            },
            get moduleName() {
              return m().name;
            },
            onClose: () => setInspectingModule(null)
          });
        }
      })
    }), null);
    createRenderEffect((_p$) => {
      var _v$ = `text-base font-mono font-extrabold ${getFpsColor(stats().currentFps)}`, _v$2 = `text-base font-mono font-bold ${getFpsColor(stats().avgFps)}`, _v$3 = `text-base font-mono font-bold ${getFpsColor(stats().minFps)}`, _v$4 = `text-base font-mono font-bold ${stats().frameDrops > 0 ? "text-rose-500 dark:text-rose-400" : "text-gray-600 dark:text-gray-300"}`;
      _v$ !== _p$.e && className(_el$7, _p$.e = _v$);
      _v$2 !== _p$.t && className(_el$10, _p$.t = _v$2);
      _v$3 !== _p$.a && className(_el$13, _p$.a = _v$3);
      _v$4 !== _p$.o && className(_el$16, _p$.o = _v$4);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    });
    return _el$;
  })();
}
delegateEvents(["click", "keydown", "keyup", "input"]);
var _tmpl$ = /* @__PURE__ */ template(`<div class="mt-4 space-y-3"><h3 class="font-semibold text-gray-900 dark:text-white text-sm">Career & Navigation Settings`), _tmpl$2 = /* @__PURE__ */ template(`<div class="space-y-4 font-sans pb-4"><div class="p-3 bg-gradient-to-r from-gray-900 via-gray-850 to-gray-900 border border-gray-700/80 rounded-xl shadow-lg space-y-3"><div class="flex items-center justify-between"><div><h3 class="font-bold text-gray-900 dark:text-white text-sm flex items-center space-x-1.5"><span>⚙️</span><span>Configuration & Preset Hub</span></h3><p class="text-[11px] text-gray-400">Save and load individual aircraft setups or whole addon state snapshots</p></div><button type=button class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow transition-all active:scale-95 flex items-center space-x-1.5"><span>📁</span><span>Browse Presets</span></button></div><div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs"><button type=button class="px-2.5 py-1.5 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-white font-medium transition-colors flex items-center justify-center space-x-1"title="Quick save current aircraft physics/engines as an Aircraft Profile"><span>✈️</span><span>Save Aircraft</span></button><button type=button class="px-2.5 py-1.5 rounded-lg bg-indigo-700/80 hover:bg-indigo-600 text-white font-medium transition-colors flex items-center justify-center space-x-1"title="Quick save current addon module states and settings as a Global Profile"><span>🌐</span><span>Save Suite</span></button><button type=button class="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-750 text-gray-200 border border-gray-700 transition-colors flex items-center justify-center space-x-1"title="Quick load default slot for current aircraft"><span>⚡</span><span>Quick Load</span></button><button type=button class="px-2.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800/60 transition-colors flex items-center justify-center space-x-1"title="Delete default slot for current aircraft"><span>🗑️</span><span>Clear Slot</span></button></div></div><div class=space-y-3><h3 class="font-semibold text-gray-900 dark:text-white text-sm">Core Modules`), _tmpl$3 = /* @__PURE__ */ template(`<div class="p-4 text-xs text-rose-500 font-sans">Failed to load Settings panel: `);
const log$3 = Logger.create("SettingsTab");
const [fuelSystemEnabled, setFuelSystemEnabled] = createSignal(core.modules.isEnabled("fuel"));
const [aircraftMarkersEnabled, setAircraftMarkersEnabled] = createSignal(core.modules.isEnabled("markers"));
const [aircraftRadarEnabled, setAircraftRadarEnabled] = createSignal(core.modules.isEnabled("radar"));
const [careerSystemEnabled, setCareerSystemEnabled] = createSignal(core.modules.isEnabled("career"));
const [definitionsEnabled, setDefinitionsEnabled] = createSignal(core.modules.isEnabled("definitions"));
const [enginesEnabled, setEnginesEnabled] = createSignal(core.modules.isEnabled("engines"));
const [marketEnabled, setMarketEnabled] = createSignal(core.modules.isEnabled("market"));
const [transportEnabled, setTransportEnabled] = createSignal(core.modules.isEnabled("transport"));
const [cancelOnCrash, setCancelOnCrash] = createSignal(true);
const [showPresetBrowser, setShowPresetBrowser] = createSignal(false);
const syncStatesWithCore = async () => {
  setFuelSystemEnabled(core.modules.isEnabled("fuel"));
  setAircraftMarkersEnabled(core.modules.isEnabled("markers"));
  setAircraftRadarEnabled(core.modules.isEnabled("radar"));
  setCareerSystemEnabled(core.modules.isEnabled("career"));
  setDefinitionsEnabled(core.modules.isEnabled("definitions"));
  setEnginesEnabled(core.modules.isEnabled("engines"));
  setMarketEnabled(core.modules.isEnabled("market"));
  setTransportEnabled(core.modules.isEnabled("transport"));
  const savedCrash = await Storage.get("cancel_mission_on_crash");
  setCancelOnCrash(savedCrash !== false);
};
const toggleModule = async (moduleId, label) => {
  const wasEnabled = core.modules.isEnabled(moduleId);
  await core.modules.toggle(moduleId);
  await syncStatesWithCore();
  const isEnabled = core.modules.isEnabled(moduleId);
  if (isEnabled === wasEnabled) {
    Notify.errorNow(`Could not ${wasEnabled ? "disable" : "enable"} ${label}. Check module diagnostics.`);
  } else {
    Notify.successNow(`${label} ${isEnabled ? "enabled" : "disabled"}`);
  }
  reloadUI();
};
const toggleDependentModule = async (moduleId, label) => {
  if (!careerSystemEnabled()) {
    Notify.warning(`Cannot toggle ${label}: Career System is currently disabled!`, "Dependencies");
    return;
  }
  await toggleModule(moduleId, label);
};
const renderSettingsTab = async () => {
  try {
    await syncStatesWithCore();
    return [(() => {
      var _el$ = _tmpl$2(), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling, _el$6 = _el$3.nextSibling, _el$7 = _el$6.firstChild, _el$8 = _el$7.nextSibling, _el$9 = _el$8.nextSibling, _el$10 = _el$9.nextSibling, _el$11 = _el$2.nextSibling, _el$12 = _el$11.firstChild;
      _el$5.$$click = () => setShowPresetBrowser(true);
      _el$7.$$click = async () => {
        await ConfigurationManager.saveAircraftProfile();
        await syncStatesWithCore();
      };
      _el$8.$$click = async () => {
        await ConfigurationManager.saveGlobalProfile();
        await syncStatesWithCore();
      };
      _el$9.$$click = () => SaveManager.load();
      _el$10.$$click = () => SaveManager.delete();
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_definitions",
        label: "Aircraft Definitions",
        comment: "Editable aerodynamic, mass, and performance parameters for active aircraft",
        get value() {
          return definitionsEnabled();
        },
        onChange: () => toggleModule("definitions", "Aircraft Definitions"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_engines",
        label: "Aircraft Engines",
        comment: "Multi-engine thrust, RPM, and turbine tuning panel",
        get value() {
          return enginesEnabled();
        },
        onChange: () => toggleModule("engines", "Aircraft Engines"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_fuel",
        label: "Fuel Management System",
        comment: "Advanced fuel consumption simulation and cockpit gauge",
        get value() {
          return fuelSystemEnabled();
        },
        onChange: () => toggleModule("fuel", "Fuel System"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_markers",
        label: "Aircraft Markers",
        comment: "Custom SVG 2D aircraft silhouettes on map and multiplayer traffic",
        get value() {
          return aircraftMarkersEnabled();
        },
        onChange: () => toggleModule("markers", "Aircraft Markers"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_radar",
        label: "Multiplayer Radar",
        comment: "Cockpit radar tracking nearby multiplayer aircraft and runways",
        get value() {
          return aircraftRadarEnabled();
        },
        onChange: () => toggleModule("radar", "Aircraft Radar"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_career",
        label: "Career & Transport System",
        comment: "Aviation market contracts, flight scoring and pilot logbook",
        get value() {
          return careerSystemEnabled();
        },
        onChange: () => toggleModule("career", "Career System"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_market",
        get label() {
          return careerSystemEnabled() ? "Aviation Market Engine" : "Aviation Market Engine 🔒 (Requires Career)";
        },
        comment: "Real-time passenger, cargo, and jet fuel rate indices",
        get value() {
          return marketEnabled();
        },
        onChange: () => toggleDependentModule("market", "Market Engine"),
        notifyMode: "none"
      }), null);
      insert(_el$11, createComponent(Input, {
        type: "boolean",
        name: "mod_transport",
        get label() {
          return careerSystemEnabled() ? "Procedural Flight Transport" : "Procedural Flight Transport 🔒 (Requires Career)";
        },
        comment: "Dynamic procedural transport mission generator and safe runway launcher",
        get value() {
          return transportEnabled();
        },
        onChange: () => toggleDependentModule("transport", "Transport Engine"),
        notifyMode: "none"
      }), null);
      insert(_el$, createComponent(Show, {
        get when() {
          return careerSystemEnabled();
        },
        get children() {
          var _el$13 = _tmpl$(), _el$14 = _el$13.firstChild;
          insert(_el$13, createComponent(Input, {
            type: "boolean",
            name: "career_cancel_crash",
            label: "Cancel Mission on Crash",
            comment: "Abort active contract and apply insurance penalty on destruction",
            get value() {
              return cancelOnCrash();
            },
            onChange: (v) => {
              setCancelOnCrash(v);
              Storage.write("cancel_mission_on_crash", v);
              Notify.successNow(`Crash Cancellation ${v ? "enabled" : "disabled"}`);
            },
            notifyMode: "none"
          }), null);
          return _el$13;
        }
      }), null);
      insert(_el$, createComponent(Show, {
        get when() {
          return fuelSystemEnabled();
        },
        get children() {
          return createComponent(FuelSettingsPanel, {});
        }
      }), null);
      insert(_el$, createComponent(Show, {
        get when() {
          return aircraftMarkersEnabled();
        },
        get children() {
          return createComponent(MarkersSettingsPanel, {});
        }
      }), null);
      insert(_el$, createComponent(Show, {
        get when() {
          return aircraftRadarEnabled();
        },
        get children() {
          return createComponent(RadarSettingsPanel, {});
        }
      }), null);
      insert(_el$, createComponent(DevSettingsPanel, {}), null);
      insert(_el$, createComponent(Show, {
        get when() {
          return showPresetBrowser();
        },
        get children() {
          return createComponent(PresetBrowserModal, {
            onClose: () => setShowPresetBrowser(false)
          });
        }
      }), null);
      return _el$;
    })()];
  } catch (e) {
    log$3.error("Failed to load settings tab UI:", e);
    return [(() => {
      var _el$15 = _tmpl$3();
      _el$15.firstChild;
      insert(_el$15, () => String(e), null);
      return _el$15;
    })()];
  }
};
delegateEvents(["click"]);
const log$2 = Logger.create("SettingsModule");
class SettingsModule {
  constructor() {
    __publicField(this, "id", "settings");
    __publicField(this, "name", "Settings & Feature Management");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Central configuration panel for enabling and tweaking modules");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "core", null);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(core2) {
    this.core = core2;
    log$2.info("SettingsModule initialized.");
  }
  async enable() {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;
    this.core.ui.registerTab(this.getTabDefinition());
    log$2.info("SettingsModule enabled");
  }
  async disable() {
    if (!this._isEnabled || !this.core) return;
    this._isEnabled = false;
    this.core.ui.unregisterTab("settings");
    log$2.info("SettingsModule disabled");
  }
  getTabDefinition() {
    return {
      id: "settings",
      title: "Settings",
      icon: TuneIcon,
      order: 99,
      className: "bg-gray-300/50 dark:bg-gray-900/70",
      render: async () => {
        return await renderSettingsTab();
      }
    };
  }
}
const settingsModule = new SettingsModule();
const log$1 = Logger.create("DeveloperModule");
class DeveloperModule {
  constructor() {
    __publicField(this, "id", "developer");
    __publicField(this, "name", "Developer & Diagnostics");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "description", "Real-time performance profiler, watch logs, and diagnostic dump exports");
    __publicField(this, "defaultEnabled", true);
    __publicField(this, "_isEnabled", false);
  }
  isEnabled() {
    return this._isEnabled;
  }
  async init(_core) {
    await DeveloperEngine.init();
    log$1.info("DeveloperModule initialized.");
  }
  async enable() {
    if (this._isEnabled) return;
    this._isEnabled = true;
    log$1.info("DeveloperModule enabled.");
  }
  async disable() {
    if (!this._isEnabled) return;
    this._isEnabled = false;
    log$1.info("DeveloperModule disabled.");
  }
  destroy() {
    DeveloperEngine.destroy();
    this._isEnabled = false;
  }
}
const developerModule = new DeveloperModule();
function registerBuiltinModules(core2) {
  core2.modules.register(aircraftConfigModule);
  core2.modules.register(definitionsModule);
  core2.modules.register(enginesModule);
  core2.modules.register(fuelModule);
  core2.modules.register(markersModule);
  core2.modules.register(radarModule);
  core2.modules.register(careerModule);
  core2.modules.register(transportModule);
  core2.modules.register(marketModule);
  core2.modules.register(developerModule);
  core2.modules.register(settingsModule);
}
const log = Logger.create("App");
const waitForGeoFSReady = (timeoutMs = 6e4) => new Promise((resolve, reject) => {
  let settled = false;
  let pollTimer = null;
  let timeoutTimer = null;
  const finish = (error) => {
    if (settled) return;
    settled = true;
    if (pollTimer !== null) window.clearInterval(pollTimer);
    if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
    if (error) reject(error);
    else resolve();
  };
  const checkState = () => {
    var _a;
    const geofs = unsafeWindow.geofs;
    if ((geofs == null ? void 0 : geofs.isReady) || ((_a = geofs == null ? void 0 : geofs.aircraft) == null ? void 0 : _a.instance)) finish();
  };
  pollTimer = window.setInterval(checkState, 200);
  timeoutTimer = window.setTimeout(() => {
    finish(new Error("GeoFS did not signal readiness within 60 seconds."));
  }, timeoutMs);
  const registerReadyCallback = unsafeWindow.executeOnEventDone;
  if (typeof registerReadyCallback === "function") {
    try {
      registerReadyCallback("geofsStarted", () => finish());
    } catch (error) {
      log.warn("Could not subscribe to GeoFS startup event; continuing to poll readiness.", error);
    }
  }
  checkState();
});
const waitForAssistantMountPoints = async (timeoutMs = 15e3) => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const mounts = getAssistantMountPoints();
    if (mounts.left && mounts.bottom) return;
    await new Promise((resolve) => window.setTimeout(resolve, 100));
  }
  throw new Error("GeoFS Assistant mount points (.geofs-ui-left and .geofs-ui-bottom) were not found.");
};
const App = () => {
  const [status, setStatus] = createStore({
    loading: true,
    ready: false,
    error: void 0
  });
  const bootstrapApplication = async () => {
    var _a, _b;
    try {
      await waitForGeoFSReady();
      await waitForAssistantMountPoints();
      log.info("Bootstrapping GeoFS Flight Assistant Core...");
      unsafeWindow.flightAssistant = {
        version: typeof GM !== "undefined" && ((_b = (_a = GM.info) == null ? void 0 : _a.script) == null ? void 0 : _b.version) ? GM.info.script.version : "0.8.1",
        core,
        refs: {},
        instance: {
          icons: {}
        },
        status,
        Storage
      };
      registerBuiltinModules(core);
      Container();
      Button();
      await core.start();
      setStatus({
        ready: true,
        loading: false,
        error: void 0
      });
      Notify.successNow("Flight Assistant ready! ✈️");
      log.info("Flight Assistant bootstrapped successfully!");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      log.error("Bootstrap error:", error);
      setStatus({
        loading: false,
        ready: false,
        error: msg
      });
      Notify.errorNow(`Error starting Assistant: ${msg}`);
    }
  };
  onMount(() => {
    void bootstrapApplication();
  });
  return [createComponent(Toaster, {}), createComponent(ModalUI, {})];
};
const root = document.body;
render(() => createComponent(App, {}), root);