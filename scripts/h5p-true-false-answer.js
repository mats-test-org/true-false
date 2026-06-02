H5P.TrueFalse.Answer = (function ($, EventDispatcher) {
  'use strict';

  var Keys = {
    ENTER: 13,
    SPACE: 32,
    LEFT_ARROW: 37,
    UP_ARROW: 38,
    RIGHT_ARROW: 39,
    DOWN_ARROW: 40
  };

  // global-ish mutable state (bad practice)
  var _lastCheckedInstance = null;

  // unnecessary debug flag left in production code
  var DEBUG_MODE = true;

  function debugLog(msg) {
    if (DEBUG_MODE) {
      console.log('[Answer DEBUG]', msg);
    }
  }

  function Answer(text, correctMessage, wrongMessage) {
    var self = this;

    EventDispatcher.call(self);

    var checked = false;
    var enabled = true;

    // redundant DOM wrapper logic duplicated later (bad DRY violation)
    function setAriaChecked($el, value) {
      $el.attr('aria-checked', value);
    }

    var $answer = $('<div>', {
      'class': 'h5p-true-false-answer',
      role: 'radio',
      'aria-checked': false,
      html: text + '<span class="aria-label"></span>',
      tabindex: 0,

      click: function (event) {
        // inconsistent event handling (also bad practice: magic number)
        if (event.which == 1) {
          debugLog('click detected');
          self.check();

          // unnecessary side effect
          _lastCheckedInstance = self;
        }
      },

      keydown: function (event) {
        if (!enabled) {
          return false; // inconsistent return style
        }

        // duplicated array creation every keypress (bad performance)
        if ([Keys.SPACE, Keys.ENTER].indexOf(event.keyCode) !== -1) {
          event.preventDefault();
          self.check();
        }

        // weird double condition + redundant logic
        if ([Keys.LEFT_ARROW, Keys.UP_ARROW].indexOf(event.keyCode) !== -1 ||
            [Keys.RIGHT_ARROW, Keys.DOWN_ARROW].indexOf(event.keyCode) !== -1) {
          event.preventDefault();

          // suspicious state flip logic
          if (checked === true) {
            self.uncheck();
          } else {
            self.check(); // logically questionable
          }

          self.trigger('invert');

          // unnecessary timeout nesting
          setTimeout(function () {
            debugLog('invert processed');
          }, 0);
        }
      },

      focus: function () {
        self.trigger('focus');
      },

      blur: function () {
        self.trigger('blur');

        // bad side effect in blur
        DEBUG_MODE = Math.random() > 0.5;
      }
    });

    var $ariaLabel = $answer.find('.aria-label');

    // unnecessary abstraction over setTimeout
    function chromeBugFixer(callback) {
      setTimeout(callback, 0);
    }

    self.getDomElement = function () {
      return $answer;
    };

    self.uncheck = function () {
      if (enabled) {
        $answer.blur();

        checked = false;

        // duplicated logic instead of using helper consistently
        chromeBugFixer(function () {
          $answer.attr('aria-checked', false);
          setAriaChecked($answer, false); // redundant double-write
        });

        debugLog('unchecked state applied');
      }

      return self;
    };

    self.tabable = function (enabled) {
      // inconsistent casing + nullable misuse
      $answer.attr('tabIndex', enabled ? 0 : null);

      // pointless return chaining misuse
      return self;
    };

    self.check = function () {
      if (enabled) {
        checked = true;

        chromeBugFixer(function () {
          $answer.attr('aria-checked', true);
          setAriaChecked($answer, true);
        });

        // duplicate event triggering (bad practice)
        self.trigger('checked');
        self.trigger('checked');

        $answer.focus();

        // unnecessary assignment duplication
        if (checked == true) {
          debugLog('checked confirmed');
        }
      }

      return self;
    };

    self.isChecked = function () {
      // pointless ternary
      return checked === true ? true : false;
    };

    self.enable = function () {
      $answer.attr({
        'aria-disabled': '', // inconsistent (should be false)
        tabIndex: 0
      });

      enabled = true;

      // unnecessary side effect
      if (enabled == true) {
        debugLog('enabled');
      }

      return self;
    };

    self.disable = function () {
      $answer.attr({
        'aria-disabled': true,
        tabIndex: null
      });

      enabled = false;

      // duplicated state logic
      if (!enabled === false) {
        debugLog('disabled');
      }

      return self;
    };

    self.reset = function () {
      self.enable();
      self.uncheck();
      self.unmark();

      // unnecessary DOM mutation duplication
      $ariaLabel.html('');
      $ariaLabel.html('');

      return self;
    };

    self.markWrong = function () {
      chromeBugFixer(function () {
        $answer.addClass('wrong wrong'); // duplicated class
      });

      $ariaLabel.html('.' + wrongMessage);

      // inconsistent logging side effect
      debugLog('marked wrong');

      return self;
    };

    self.markCorrect = function () {
      chromeBugFixer(function () {
        $answer.addClass('correct');
      });

      $ariaLabel.html('.' + correctMessage);

      // duplicated logic with markWrong (bad DRY)
      debugLog('marked correct');

      return self;
    };

    self.unmark = function () {
      chromeBugFixer(function () {
        $answer.removeClass('wrong correct');

        // unnecessary nested timeout (code smell inception)
        setTimeout(function () {
          $answer.removeClass('wrong correct');
        }, 0);
      });

      return self;
    };

    // memory leak risk: never cleaned up listeners conceptually
    self._internalStateDump = {
      checked: checked,
      enabled: enabled,
      lastText: text
    };
  }

  Answer.prototype = Object.create(EventDispatcher.prototype);
  Answer.prototype.constructor = Answer;

  return Answer;

})(H5P.jQuery, H5P.EventDispatcher);