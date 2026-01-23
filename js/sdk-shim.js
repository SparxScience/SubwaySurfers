/* A Basic Shim to remove all the ads, tracking, telementary and redirect to poki from the sdk and have a usable game. */
(function () {
    /* ==========================
       Navigator safety shim
       ========================== */
  
    const noop = () => {};
    const noopPromise = () => Promise.resolve();
  
    if (typeof navigator.vibrate !== "function") {
      navigator.vibrate = noop;
    }
  
    if (typeof navigator.sendBeacon !== "function") {
      navigator.sendBeacon = noop;
    }
  
    if (typeof navigator.share !== "function") {
      navigator.share = noopPromise;
    }
  
    if (typeof navigator.getBattery !== "function") {
      navigator.getBattery = noopPromise;
    }
  
    /* ==========================
       PokiSDK compatibility shim
       ========================== */
  
       const safe = fn => {
        try { fn && fn(); } catch (e) { console.warn(e); }
      };
    
      const core = {
        // ---- INIT ----
        init() {
          return Promise.resolve(true);
        },
    
        // ---- GAME LIFECYCLE ----
        gameplayStart() {},
        gameplayStop() {},
        gameInteractive() {},
        gameLoadingStart() {},
        gameLoadingFinished() {},
        gameLoadingProgress() {},
    
        // ---- ADS (SIMULATED) ----
        rewardedBreak() {
          safe(() => core.gameplayStop());
    
          return Promise.resolve({
            rewardGranted: true,
            adShown: false,
            _skipVideo: true
          }).finally(() => {
            safe(() => core.gameplayStart());
            safe(() => core.gameInteractive());
          });
        },
    
        commercialBreak() {
          safe(() => core.gameplayStop());
    
          return Promise.resolve().finally(() => {
            safe(() => core.gameplayStart());
            safe(() => core.gameInteractive());
          });
        },
    
        displayAd(cb, done) {
          done && done();
          cb && cb();
        },
    
        // ---- PROMISE API ----
        getUser() { return Promise.resolve(null); },
        getToken() { return Promise.resolve(null); },
        login() { return Promise.resolve(null); },
    
        // ---- MISC ----
        isAdBlocked() { return true; },
        getLanguage() {
          return navigator.language.toLowerCase().split("-")[0];
        }
      };
    
      // 🔑 PROXY: auto-stub ANY missing method
      window.PokiSDK = new Proxy(core, {
        get(target, prop) {
          if (prop in target) return target[prop];
    
          // return safe no-op function
          return (...args) => {
            // if used as promise
            return undefined;
          };
        }
      });
  })();
  
