(async function CatSnippetPauseAware() {
  while (!Spicetify?.Player || !Spicetify?.CosmosAsync) {
    await new Promise(r => setTimeout(r, 300));
  }

  /* ---------- GIF URLs ---------- */
  const PLAYING_GIF =
    "https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExYnl6ZXNtNXZtZXdobG9jMGZvZHZnY3oydmR1c2k2OXgzNHRrbTV1OSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/BXjqytvu9bKzCUHdzz/giphy.gif";

  const PAUSED_GIF =
    "https://media1.tenor.com/m/fqRhUvHhmRUAAAAC/horrible-cat-not-funny-at-all.gif";

  /* ---------- CSS ---------- */
  const style = document.createElement("style");
  style.textContent = `
    #cat-snippet {
      position: fixed;
      bottom: 72px; /* sits on play bar */
      left: 12px;
      width: 56px;
      height: 56px;

      background-image: url("${PLAYING_GIF}");
      background-size: contain;
      background-repeat: no-repeat;
      background-position: center;

      image-rendering: high-quality;
      z-index: 9999;
      pointer-events: none;

      animation: catBounce var(--cat-speed, 0.6s) infinite linear;
      animation-play-state: paused;
    }

    /* Playing state */
    #cat-snippet.playing {
      animation-play-state: running;
      background-image: url("${PLAYING_GIF}");
    }

    /* Paused state */
    #cat-snippet.paused {
      animation-play-state: paused;
      background-image: url("${PAUSED_GIF}");
    }

    @keyframes catBounce {
      0% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
      100% { transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);

  /* ---------- Cat element ---------- */
  const cat = document.createElement("div");
  cat.id = "cat-snippet";
  document.body.appendChild(cat);

  /* ---------- BPM Sync ---------- */
  async function updateBPM() {
    const item = Spicetify.Player.data?.item;

    if (!item || item.type !== "track") {
      document.documentElement.style.setProperty("--cat-speed", "0.6s");
      return;
    }

    try {
      const features = await Spicetify.CosmosAsync.get(
        `https://api.spotify.com/v1/audio-features/${item.id}`
      );

      if (!features?.tempo) return;

      document.documentElement.style.setProperty(
        "--cat-speed",
        `${(60 / features.tempo).toFixed(2)}s`
      );
    } catch {}
  }

  /* ---------- Play / Pause State ---------- */
  function updatePlayState() {
    if (Spicetify.Player.isPlaying()) {
      cat.classList.remove("paused");
      cat.classList.add("playing");
    } else {
      cat.classList.remove("playing");
      cat.classList.add("paused");
    }
  }

  /* ---------- Events ---------- */
  Spicetify.Player.addEventListener("songchange", updateBPM);
  Spicetify.Player.addEventListener("onplaypause", updatePlayState);

  /* ---------- Initial ---------- */
  updateBPM();
  updatePlayState();
})();
