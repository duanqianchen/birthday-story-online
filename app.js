(() => {
  const { people, chapters, letter } = window.birthdayStory;
  const { setGlyph, drawScene, drawPortrait, drawCover, drawHero, sceneCast } = window.pixelArt;
  const byId = id => document.getElementById(id);
  const storyPhotos = new Map(chapters.flatMap(chapter => chapter.memories.map(memory => [memory.id, memory])));
  const formerNames = new RegExp(Object.keys(window.formerClassmateNames).join("|"), "g");
  const memories = Object.entries(window.photoIndex).flatMap(([chapter, photos]) =>
    Object.entries(photos).map(([filename, id]) => {
      const name = filename.replace(formerNames, former => window.formerClassmateNames[former]);
      return { id, name, chapter, title: storyPhotos.get(id)?.title ?? name, text: window.photoCaptions[chapter][filename] };
    }),
  );
  const memoryById = new Map(memories.map(memory => [memory.id, memory]));
  const saveKey = "school-days-birthday-v2";
  const lastChapter = chapters.length - 1;
  const filmChapter = lastChapter - 1;
  const recessChapter = chapters.findIndex(chapter => chapter.recess);
  const napChapter = chapters.findIndex(chapter => chapter.scene === "nap");
  const recessPhotos = chapters[recessChapter].recess;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const talkSpots = {
    lesson: { tiantian: [36, 28] },
  };
  const finale = [
    { label: "点亮蜡烛", hint: "点一下蛋糕旁的图标", icon: "cake", at: [66, 74] },
    { label: "许愿，吹蜡烛", hint: "在心里许个愿，再吹蜡烛", icon: "cake", at: [66, 74], text: "我把手在胸前合起来。烛光里，刚才翻过的那些照片又一张张从脑子里闪过去。" },
    { label: "拆开生日信", hint: "桌上还有一封给我的信", icon: "heart", at: [74, 80], text: "蜡烛灭了。我一低头，才看到蛋糕旁边的信封，上面写着「给二十岁的你」。" },
    { label: "再翻翻相册", hint: "之前走过的章节可以随时回去", icon: "heart", at: [74, 80], text: "我把信折好，放在相册的最后一页。等下次见面，还可以在后面多放一张照片。" },
  ];
  const nextLabels = ["继续故事", "回教室上课", "继续故事", "去午休", "回晚课", "翻开研学相册", "看看高考之后", "回母校看看", "继续大学回忆", "开始放映"];
  const dialog = byId("memory-dialog");
  const dialogBody = byId("dialog-body");
  const wishesDialog = byId("wishes-dialog");
  const wishesVideo = byId("wishes-video");
  const wishesPlaylist = "assets/video/original/wishes.m3u8";
  const music = byId("background-music");
  const musicButton = byId("music");
  music.volume = .24;
  let state = newStory(readPreferences());
  let audio;
  let currentScene;
  let animationFrame;
  let filmTimer;
  let filmPlaying = !reducedMotion.matches;
  let filmFast = false;
  let wishesStream;
  let resumeMusicAfterWishes = false;
  let dialogBack;
  let activeInteraction;
  let dialoguePhoto;
  let transitioning = false;
  let photoStoryTimer;
  let photoStoryPlaying = true;
  const visitedMorning = new Set();

  function newStory({ collected = [], sound = false } = {}) {
    return { chapter: 0, unlocked: 0, beat: 0, phase: 0, collected, seen: [], sound, filmQueue: null, filmIndex: 0, filmFinished: false, wishesFinished: false, pickedPortrait: false };
  }

  function readPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(saveKey)) ?? JSON.parse(localStorage.getItem("school-days-birthday-v1"));
      const collected = Array.isArray(saved?.collected) ? [...new Set(saved.collected.filter(id => memoryById.has(id)))] : [];
      return { collected, sound: saved?.sound === true };
    } catch {
      return {};
    }
  }

  function savePreferences() {
    try {
      const { collected, sound } = state;
      localStorage.setItem(saveKey, JSON.stringify({ collected, sound }));
    } catch {
      // Keep the story playable when local storage is unavailable.
    }
  }

  function icon(name) {
    const element = document.createElement("span");
    element.setAttribute("aria-hidden", "true");
    setGlyph(element, name);
    return element;
  }

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function photoPath(id) {
    return `assets/photos/${id}.jpg`;
  }

  function twoDigits(number) {
    return String(number).padStart(2, "0");
  }

  function setDialogue(personId, line) {
    byId("speaker").textContent = people[personId].name;
    byId("line").textContent = line;
    drawPortrait(byId("portrait"), personId);
  }

  function renderRoute() {
    const route = byId("route");
    byId("chapter-count").textContent = `${twoDigits(state.chapter + 1)} / ${twoDigits(chapters.length)}`;
    route.replaceChildren(...chapters.map((chapter, index) => {
      const item = element("li");
      const button = element("button", "route-step");
      button.type = "button";
      button.disabled = index > state.unlocked;
      if (index === state.chapter) button.setAttribute("aria-current", "step");
      const status = button.disabled ? "lock" : index === state.chapter ? "arrow" : "check";
      const marker = icon(status);
      marker.className = "route-status";
      button.append(element("span", "route-number", twoDigits(index + 1)), element("span", "route-name", chapter.title), marker);
      button.addEventListener("click", () => {
        if (state.chapter !== index || state.beat !== 0) goToChapter(index);
      });
      item.append(button);
      return item;
    }));
  }

  function renderProgress() {
    const count = state.collected.length;
    const total = memories.length;
    byId("header-count").textContent = `${count}/${total}`;
    byId("open-album").setAttribute("aria-label", `我的相册，已收集 ${count} 张，共 ${total} 张`);
    byId("progress-text").textContent = `已收藏 ${count} / ${total} 张`;
    const progress = byId("progress");
    progress.max = total;
    progress.value = count;
    progress.setAttribute("aria-label", "照片收集进度");
    const cover = byId("cover-photo");
    cover.hidden = count === 0;
    byId("cover-art").hidden = count > 0;
    if (count) cover.src = photoPath(state.collected.at(-1));
  }

  function hotspot({ at, label, glyph, type, featured = false, action }) {
    const button = element("button", `hotspot ${type}`);
    button.type = "button";
    button.style.left = `${at[0]}%`;
    button.style.top = `${at[1]}%`;
    button.dataset.featured = String(featured);
    button.setAttribute("aria-label", label);
    const iconNode = icon(glyph);
    const tooltip = element("span", "hotspot-label", label);
    tooltip.setAttribute("aria-hidden", "true");
    button.append(iconNode, tooltip);
    button.addEventListener("click", () => {
      button.focus({ preventScroll: true });
      action(button, iconNode);
    });
    return button;
  }

  function renderStage() {
    const chapter = chapters[state.chapter];
    const beat = chapter.lines[state.beat];
    const currentFinale = finale[state.phase];
    const birthday = state.chapter === lastChapter;
    const film = state.chapter === filmChapter;
    const photoStory = Boolean(chapter.photoStory);
    byId("chapter-title").textContent = chapter.title;
    byId("scene-time").textContent = beat.time ?? chapter.time;
    byId("scene-location").textContent = beat.place ?? chapter.place;
    setGlyph(byId("scene-icon"), chapter.icon);
    clearTimeout(filmTimer);
    clearTimeout(photoStoryTimer);
    byId("film").hidden = !film;
    byId("lunch").hidden = !photoStory;
    byId("story-panel").hidden = photoStory;
    byId("stage").hidden = film || photoStory;
    currentScene = film || photoStory ? null : beat.scene ?? chapter.scene;
    activeInteraction = undefined;
    showDialoguePhoto();
    startSceneAnimation();
    setDialogue("me", (birthday && currentFinale.text) || beat.text || beat);
    const buttons = [];

    const available = chapter.memories.filter(memory => memory.at && (memory.beat === undefined || memory.beat === state.beat));
    const featuredMemory = available.find(memory => memory.label && !state.collected.includes(memory.id));
    for (const memory of available) {
      const collected = state.collected.includes(memory.id);
      const button = hotspot({
        at: memory.at,
        label: memory.label ?? memory.title,
        glyph: collected ? "check" : "camera",
        featured: memory.featured || memory === featuredMemory,
        type: collected ? "collected" : "photo",
        action: (button, glyph) => {
          markSeen(memory.id);
          collect(memory.id);
          button.classList.add("collected");
          button.dataset.featured = String(Boolean(memory.featured));
          setGlyph(glyph, "check");
          if (memory.dialogue) setDialogue(memory.dialogue.speaker, memory.dialogue.line);
          openPhoto(memoryById.get(memory.id), false);
        },
      });
      button.dataset.memory = memory.id;
      buttons.push(button);
    }
    for (const [id, at] of Object.entries(talkSpots[currentScene] ?? {})) {
      if (!chapter.talks?.[id]) continue;
      buttons.push(hotspot({
        at,
        label: `和${people[id].name}说话`,
        glyph: "chat",
        type: "talk",
        action: () => {
          speak(id, chapter);
        },
      }));
    }
    if (currentScene === "morning") {
      for (const [id, interaction] of Object.entries(chapter.interactions)) {
        const done = visitedMorning.has(id);
        buttons.push(hotspot({
          at: interaction.at,
          label: `${people[id].name} · ${interaction.action}`,
          glyph: done ? "check" : "chat",
          type: `talk morning-talk${done ? " completed" : ""}`,
          action: (button, glyph) => {
            playMorningInteraction(id, interaction);
            button.classList.add("completed");
            setGlyph(glyph, "check");
          },
        }));
      }
    }
    if (birthday) {
      buttons.push(hotspot({
        at: currentFinale.at,
        label: state.phase === 3 ? "再读一遍信" : currentFinale.label,
        glyph: currentFinale.icon,
        type: "photo",
        featured: true,
        action: () => state.phase === 3 ? openLetter() : advanceBirthday(true),
      }));
    }
    if (currentScene === "recess") buttons.push(...recessHotspots());
    byId("hotspots").replaceChildren(...buttons);
    renderSceneCast(chapter);
    byId("hint-text").textContent = birthday ? `点名字看祝福 · ${currentFinale.hint}` : "点相机收照片，点气泡和同学说话";
    byId("advance-label").textContent = birthday ? currentFinale.label : beat.next ?? (state.beat < chapter.lines.length - 1 ? "继续故事" : nextLabels[state.chapter]);
    byId("advance").disabled = false;
    if (currentScene === "wake") {
      byId("hint-text").textContent = "铃声过后，读书声还在继续";
      byId("advance-label").textContent = "抬头看教室";
    }
    if (currentScene === "morning") byId("hint-text").textContent = "点讲台或过道里的气泡，看看他们在做什么";
    if (currentScene === "hallway") byId("hint-text").textContent = "点窗边或栏杆旁的相机，看看他们在聊什么";
    if (currentScene === "lesson") byId("hint-text").textContent = "点黑板前的气泡听讲，点同学旁的相机看照片";
    if (currentScene === "recess") {
      byId("advance-label").textContent = "去走廊透透气";
      updateRecessHint();
    }
    if (film) renderFilm();
    if (photoStory) renderPhotoStory();
    if (currentScene === "nap") updateNapProgress();
  }

  function updateNapProgress() {
    const photos = chapters[napChapter].memories.filter(memory => memory.beat === 0);
    const count = photos.filter(memory => state.collected.includes(memory.id)).length;
    byId("advance").disabled = count < photos.length;
    byId("hint-text").textContent = count < photos.length ? `看看教室里的三张午休照片（${count}/${photos.length}）` : "午休照片看完了，等大家起床吧";
  }

  function renderPhotoStory() {
    const chapter = chapters[state.chapter];
    const frames = chapter.lines;
    const frame = frames[state.beat];
    const memory = memoryById.get(frame.photo);
    const player = byId("lunch");
    const contained = chapter.photoStory === "contain";
    player.classList.toggle("contains-photo", contained);
    player.setAttribute("aria-label", chapter.title);
    const image = byId("lunch-photo");
    image.alt = memory.title;
    image.style.objectPosition = frame.position ?? "center";
    if (image.getAttribute("src") !== photoPath(frame.photo)) image.src = photoPath(frame.photo);
    byId("lunch-location").hidden = !contained;
    byId("lunch-location").textContent = contained ? frame.place ?? chapter.place : "";
    byId("lunch-caption-text").textContent = frame.text ?? memory.text;
    byId("lunch-progress").textContent = `${state.beat + 1} / ${frames.length}`;
    byId("lunch-next").textContent = state.beat === frames.length - 1 ? nextLabels[state.chapter] : "下一张";
    const collected = state.collected.includes(frame.photo);
    byId("lunch-save").disabled = collected;
    byId("lunch-save").textContent = collected ? "已收藏" : "收藏照片";
    byId("lunch-play").textContent = photoStoryPlaying ? "暂停" : "继续播放";
    const next = frames[state.beat + 1];
    if (next) new Image().src = photoPath(next.photo);
    schedulePhotoStory();
  }

  function schedulePhotoStory() {
    clearTimeout(photoStoryTimer);
    const chapter = chapters[state.chapter];
    if (!chapter.photoStory || transitioning || document.hidden || dialog.open) return;
    const image = byId("lunch-photo");
    if (!image.complete) return;
    const frame = chapter.lines[state.beat];
    if (image.naturalWidth) markSeen(frame.photo);
    if (photoStoryPlaying) photoStoryTimer = setTimeout(() => void advancePhotoStory(), frame.duration);
  }

  function advancePhotoStory() {
    const chapter = chapters[state.chapter];
    if (!chapter.photoStory || transitioning) return;
    clearTimeout(photoStoryTimer);
    const next = chapter.lines[state.beat + 1];
    if (!next) return goToChapter(state.chapter + 1);
    const showPhoto = () => {
      state.beat += 1;
      renderStage();
    };
    if (next.cut) return showCurtain(next.cut, next.time ?? next.place ?? chapter.time, showPhoto);
    showPhoto();
  }

  function updateRecessHint() {
    byId("hint-text").textContent = state.pickedPortrait ? "小画像在手里。试试嚣张，或桌上的清华明信片" : "点场景里的同学，别漏了后排桌上的小画像";
  }

  function recessHotspots(onlySecrets = false) {
    return Object.entries(recessPhotos).flatMap(([id, moment]) => {
      const secret = storyPhotos.get(moment.photo).secret;
      if (onlySecrets && !secret) return [];
      if (secret && !state.pickedPortrait) return [];
      const collected = state.collected.includes(moment.photo);
      const prop = id === "portrait" || id === "postcard";
      const button = hotspot({
        at: moment.at,
        label: moment.label,
        glyph: collected ? "check" : prop ? "album" : "camera",
        type: prop ? "recess-prop" : collected ? "collected recess-photo" : "photo recess-photo",
        action: (source, glyph) => {
          const unlocking = id === "portrait" && !state.pickedPortrait;
          if (unlocking) {
            state.pickedPortrait = true;
          }
          setDialogue(moment.speaker ?? "me", moment.line);
          setGlyph(glyph, "check");
          if (unlocking) byId("hotspots").append(...recessHotspots(true));
          openRecessPhoto(moment, unlocking);
          updateRecessHint();
        },
      });
      button.dataset.moment = id;
      return [button];
    });
  }

  function openRecessPhoto(moment, unlocking) {
    markSeen(moment.photo);
    collect(moment.photo);
    const memory = memoryById.get(moment.photo);
    const content = [dialogTitle(memory.title), makePhoto(memory, "photo-large"), element("p", "photo-caption", memory.text)];
    if (unlocking) {
      content.push(element("p", "recess-clue", "小画像拿到啦。回教室找嚣张，或把它摆到右边桌上的清华明信片前。"));
    }
    showDialog("下课十分钟", content);
  }

  function speak(id, chapter) {
    if (currentScene === "morning" && chapter.interactions[id]) {
      playMorningInteraction(id, chapter.interactions[id]);
      return;
    }
    const memory = chapter.memories.find(item => item.actors?.includes(id) && (item.beat === undefined || item.beat === state.beat));
    const photoButton = memory && byId("hotspots").querySelector(`[data-memory="${memory.id}"]`);
    if (photoButton) {
      photoButton.click();
      return;
    }
    showDialoguePhoto();
    setDialogue(id, chapter.talks?.[id] ?? window.classmateLines[id]);
    playNotes([493.88]);
  }

  function showDialoguePhoto(id) {
    dialoguePhoto = id;
    byId("dialogue-photo").hidden = !id;
    byId("dialogue-photo-label").textContent = id ? `看照片 · ${memoryById.get(id).title}` : "";
  }

  function playMorningInteraction(id, interaction) {
    visitedMorning.add(id);
    activeInteraction = { id, start: performance.now() };
    setDialogue(id, interaction.line);
    showDialoguePhoto(interaction.photo);
    if (reducedMotion.matches) drawScene(byId("scene"), currentScene, state.phase, 0, { id, elapsed: 2 });
    playNotes(id === "bing" ? [392] : [493.88]);
  }

  function renderSceneCast(chapter) {
    const cast = byId("scene-cast");
    const party = currentScene === "birthday";
    const ids = [...new Set(sceneCast[currentScene] ?? [])];
    cast.classList.toggle("is-party", party);
    cast.hidden = ids.length === 0;
    cast.replaceChildren(...ids.map(id => {
      const name = currentScene === "hallway" && id === "ao" ? "校长" : people[id].name;
      const button = element("button", "cast-chip", name);
      button.type = "button";
      if (party) button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        speak(id, chapter);
        if (party) {
          cast.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
          button.setAttribute("aria-pressed", "true");
        }
      });
      return button;
    }));
  }

  function startSceneAnimation() {
    cancelAnimationFrame(animationFrame);
    if (!currentScene) return;
    const canvas = byId("scene");
    drawScene(canvas, currentScene, state.phase, 0, sceneInteraction(0));
    if (reducedMotion.matches) return;
    let previous = 0;
    function tick(time) {
      if (time - previous >= 62 && !document.hidden && !dialog.open) {
        drawScene(canvas, currentScene, state.phase, time / 1000, sceneInteraction(time));
        previous = time;
      }
      animationFrame = requestAnimationFrame(tick);
    }
    animationFrame = requestAnimationFrame(tick);
  }

  function sceneInteraction(time) {
    if (currentScene === "recess") return { pickedPortrait: state.pickedPortrait };
    if (!activeInteraction) return undefined;
    return { id: activeInteraction.id, elapsed: Math.max(0, (time - activeInteraction.start) / 1000) };
  }

  function prepareFilm() {
    if (!state.filmQueue) {
      state.filmQueue = memories.filter(memory => !state.seen.includes(memory.id)).map(memory => memory.id);
      state.filmIndex = 0;
    }
    const total = state.filmQueue.length;
    state.filmIndex = Math.min(state.filmIndex, Math.max(0, total - 1));
    if (total === 0) state.filmFinished = true;
  }

  function renderFilm() {
    prepareFilm();
    const total = state.filmQueue.length;
    const memory = memoryById.get(state.filmQueue[state.filmIndex]);
    const photo = byId("film-photo");
    photo.hidden = !memory;
    if (memory) {
      const path = photoPath(memory.id);
      if (photo.getAttribute("src") !== path) {
        photo.src = path;
        byId("film-screen").style.setProperty("--frame", `url("${path}")`);
        if (!reducedMotion.matches) photo.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 190 });
      }
      photo.alt = memory.title;
      const next = state.filmQueue[state.filmIndex + 1];
      if (next) {
        const preload = new Image();
        preload.src = photoPath(next);
      }
    }
    byId("film-count").textContent = total ? `${state.filmIndex + 1} / ${total}` : "放映完毕";
    byId("film-category").textContent = memory?.chapter ?? "相册";
    byId("film-title").textContent = memory?.title ?? "所有照片都翻过了";
    byId("film-text").textContent = memory?.text ?? "教室的铃声又响了一次。";
    byId("film-prev").disabled = state.filmIndex === 0;
    byId("film-next").disabled = state.filmIndex >= total - 1;
    byId("film-play").disabled = !total;
    byId("film-play").replaceChildren(icon(filmPlaying ? "pause" : "play"), document.createTextNode(filmPlaying ? "暂停" : "播放"));
    byId("film-play").setAttribute("aria-label", filmPlaying ? "暂停" : "播放");
    byId("film-fast").textContent = filmFast ? "快速播放" : "加快放映";
    byId("film-fast").setAttribute("aria-pressed", String(filmFast));
    const collected = memory && state.collected.includes(memory.id);
    byId("film-collect").disabled = !memory || collected;
    byId("film-collect").replaceChildren(icon(collected ? "check" : "camera"), document.createTextNode(collected ? "已收藏" : "收藏这张"));
    const progress = byId("film-progress");
    progress.max = Math.max(total, 1);
    progress.value = total ? state.filmIndex + 1 : 1;
    byId("wishes-replay").hidden = !state.wishesFinished;
    byId("hint-text").textContent = state.wishesFinished ? "祝福看完了，蛋糕上的蜡烛还等着我。" :
      state.filmFinished ? "照片放完了。大家还留了一段生日祝福。" : "照片会自动换页，也可以手动翻看";
    byId("advance-label").textContent = state.wishesFinished ? "回到二十岁" : "播放生日祝福";
    byId("advance").disabled = false;
    scheduleFilm();
  }

  function scheduleFilm() {
    clearTimeout(filmTimer);
    if (state.chapter !== filmChapter || transitioning || !filmPlaying || !state.filmQueue?.length || dialog.open || wishesDialog.open || document.hidden) return;
    filmTimer = setTimeout(() => {
      if (state.filmIndex >= state.filmQueue.length - 1) {
        state.filmFinished = true;
        filmPlaying = false;
        renderFilm();
        return;
      }
      moveFilm(1, false);
    }, filmFast ? 1500 : 4700);
  }

  function moveFilm(direction, manual = true) {
    const last = state.filmQueue.length - 1;
    state.filmIndex = Math.max(0, Math.min(last, state.filmIndex + direction));
    state.filmFinished = manual && state.filmIndex === last;
    renderFilm();
  }

  function prepareWishesSource() {
    if (wishesVideo.error && wishesStream) {
      wishesStream.destroy();
      wishesStream = undefined;
    }
    if (wishesVideo.hasAttribute("src")) {
      if (wishesVideo.error) wishesVideo.load();
      return true;
    }
    if (location.protocol === "file:") {
      wishesVideo.src = "../12.8牛逼姐生日祝福视频.mp4";
    } else if (wishesVideo.canPlayType("application/vnd.apple.mpegurl")) {
      wishesVideo.src = wishesPlaylist;
    } else {
      const Hls = window.Hls;
      if (!Hls?.isSupported()) return false;
      const stream = new Hls({ maxBufferLength: 20, backBufferLength: 20 });
      wishesStream = stream;
      stream.on(Hls.Events.ERROR, (_, event) => {
        if (!event.fatal || wishesStream !== stream) return;
        wishesStream = undefined;
        stream.destroy();
        showWishesError();
      });
      stream.attachMedia(wishesVideo);
      stream.loadSource(wishesPlaylist);
    }
    return true;
  }

  function playWishesVideo() {
    byId("wishes-error").hidden = true;
    if (!prepareWishesSource()) {
      showWishesError();
      return;
    }
    const standardFullscreen = document.fullscreenEnabled && wishesVideo.requestFullscreen;
    if (!standardFullscreen && wishesVideo.webkitEnterFullscreen) wishesVideo.playsInline = false;
    wishesVideo.play().catch(error => {
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") showWishesError();
    });
    if (standardFullscreen) {
      wishesVideo.requestFullscreen().catch(() => {});
    } else if (wishesVideo.webkitSupportsFullscreen) {
      try { wishesVideo.webkitEnterFullscreen(); } catch { /* The viewer fills the page. */ }
    }
  }

  function openWishes() {
    if (wishesDialog.open) return;
    clearTimeout(filmTimer);
    resumeMusicAfterWishes = !music.paused;
    music.pause();
    if (wishesVideo.ended) wishesVideo.currentTime = 0;
    wishesDialog.showModal();
    playWishesVideo();
  }

  function finishWishes() {
    if (!wishesDialog.open) return;
    state.wishesFinished = true;
    filmPlaying = false;
    wishesDialog.close();
  }

  function exitWishesFullscreen() {
    if (document.fullscreenElement === wishesVideo) document.exitFullscreen().catch(() => {});
    if (wishesVideo.webkitDisplayingFullscreen) {
      try { wishesVideo.webkitExitFullscreen?.(); } catch { /* The browser may already be closing fullscreen. */ }
    }
  }

  function showWishesError() {
    if (!wishesDialog.open) return;
    exitWishesFullscreen();
    byId("wishes-error").hidden = false;
  }

  function closeWishes() {
    wishesVideo.pause();
    exitWishesFullscreen();
    if (resumeMusicAfterWishes) void playMusic();
    resumeMusicAfterWishes = false;
    renderFilm();
    byId("advance").focus({ preventScroll: true });
  }

  function collect(id) {
    if (state.collected.includes(id)) return;
    state.collected.push(id);
    savePreferences();
    renderProgress();
    if (currentScene === "nap") updateNapProgress();
    byId("announcement").textContent = `已收藏照片：${memoryById.get(id).title}`;
    playNotes([659.25, 880]);
  }

  function markSeen(id) {
    if (state.seen.includes(id)) return;
    state.seen.push(id);
  }

  function goToChapter(index) {
    if (transitioning) return;
    const chapter = chapters[index];
    const first = chapter.lines[0];
    return showCurtain(chapter.entry ?? first.cut ?? chapter.title, first.time ?? chapter.time, () => enterChapter(index), chapter.bell, true);
  }

  function enterChapter(index) {
    state.chapter = index;
    state.unlocked = Math.max(state.unlocked, index);
    state.beat = 0;
    if (chapters[index].photoStory) photoStoryPlaying = true;
    byId("advance").disabled = false;
    byId("confetti").replaceChildren();
    renderRoute();
    renderStage();
  }

  function focusChapter() {
    const heading = byId("chapter-title");
    heading.focus({ preventScroll: true });
    const control = chapters[state.chapter].photoStory ? byId("lunch-next") : byId("advance");
    const { top, bottom } = control.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) heading.scrollIntoView({ block: "nearest" });
  }

  async function showCurtain(title, time, change, bell, focus = false) {
    const curtain = byId("scene-transition");
    const layout = byId("story-layout");
    const restart = byId("restart");
    curtain.querySelector("span").textContent = time;
    curtain.querySelector("strong").textContent = title;
    transitioning = true;
    restart.disabled = true;
    layout.inert = true;
    curtain.hidden = false;
    const still = reducedMotion.matches;
    try {
      try { if (bell) playSchoolBell([0, .35, .71], bell); } catch { /* The transition also has a visual cue. */ }
      if (!still) await curtain.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: "forwards" }).finished;
      await new Promise(resolve => setTimeout(resolve, still ? 750 : 440));
      change();
      if (!still) await curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 470, fill: "forwards" }).finished;
    } finally {
      curtain.hidden = true;
      curtain.getAnimations().forEach(animation => animation.cancel());
      layout.inert = false;
      transitioning = false;
      restart.disabled = false;
      if (focus) focusChapter();
      scheduleFilm();
      schedulePhotoStory();
    }
  }

  function advance() {
    if (transitioning) return;
    const chapter = chapters[state.chapter];
    if (state.chapter === lastChapter) {
      advanceBirthday(false);
    } else if (state.chapter === filmChapter) {
      if (state.wishesFinished) goToChapter(lastChapter);
      else openWishes();
    } else if (state.beat < chapter.lines.length - 1) {
      const from = chapter.lines[state.beat];
      const next = chapter.lines[state.beat + 1];
      const nextScene = next.scene ?? chapter.scene;
      const change = () => {
        state.beat += 1;
        renderStage();
      };
      if (next.cut || (from.scene ?? chapter.scene) !== nextScene || (from.place ?? chapter.place) !== (next.place ?? chapter.place)) {
        void showCurtain(next.cut ?? next.place ?? chapter.title, next.time ?? chapter.time, change, next.bell, true);
      } else {
        change();
        playNotes([587.33]);
      }
    } else {
      goToChapter(state.chapter + 1);
    }
  }

  function celebrate() {
    const colors = ["#f9d086", "#e49588", "#95ba99", "#fbedd0", "#ad90ac"];
    const confetti = byId("confetti");
    confetti.replaceChildren(...Array.from({ length: 36 }, (_, index) => {
      const piece = element("span", "confetti-piece");
      piece.style.left = `${(index * 29 + 3) % 100}%`;
      piece.style.background = colors[index % colors.length];
      piece.style.animationDelay = `${(index % 7) * 65}ms`;
      return piece;
    }));
  }

  function advanceBirthday(fromScene) {
    if (state.phase === 3) {
      openAlbum();
      return;
    }
    state.phase += 1;
    renderStage();
    if (fromScene) byId("hotspots").querySelector("button").focus({ preventScroll: true });
    if (state.phase === 1) playNotes([523.25, 659.25, 783.99]);
    if (state.phase === 2) {
      celebrate();
      playNotes([659.25, 783.99, 1046.5, 1318.51]);
    }
    if (state.phase === 3) openLetter();
  }

  function showDialog(kicker, content, back = false) {
    byId("dialog-kicker").textContent = kicker;
    byId("dialog-back").hidden = !back;
    dialogBack = back;
    dialogBody.replaceChildren(...content);
    if (!dialog.open) dialog.showModal();
    clearTimeout(filmTimer);
    clearTimeout(photoStoryTimer);
    dialog.scrollTop = 0;
    byId(back ? "dialog-back" : "dialog-close").focus();
  }

  function dialogTitle(title) {
    const heading = element("h2", "", title);
    heading.id = "dialog-title";
    return heading;
  }

  function makePhoto(memory, className) {
    const photo = element("img", className);
    photo.src = photoPath(memory.id);
    photo.alt = memory.title;
    return photo;
  }

  function openAlbum() {
    const grid = element("div", "album-grid");
    for (const memory of memories) {
      const cell = element("button", "album-cell");
      cell.type = "button";
      if (state.collected.includes(memory.id)) {
        const photo = makePhoto(memory, "");
        photo.alt = "";
        photo.loading = "lazy";
        cell.append(photo);
        cell.addEventListener("click", () => openPhoto(memory, true));
      } else {
        cell.disabled = true;
        const placeholder = element("span", "locked-photo");
        placeholder.append(icon("lock"));
        cell.append(placeholder);
      }
      cell.append(element("span", "cell-title", memory.title));
      grid.append(cell);
    }
    const intro = element("p", "dialog-intro", `已收藏 ${state.collected.length} / ${memories.length} 张。点场景里的相机，或在放映里收藏喜欢的照片。`);
    showDialog("回忆收集", [dialogTitle("我的相册"), intro, grid]);
  }

  function relatedPhotos(person) {
    const names = [person.name, ...(window.photoAliases[person.name] ?? [])];
    return memories.filter(memory => names.some(name => memory.name.includes(name) || memory.title.includes(name)));
  }

  function openCast() {
    const grid = element("div", "cast-grid");
    const entries = Object.entries(people).sort((a, b) => Number(!!b[1].detail) - Number(!!a[1].detail));
    for (const [id, person] of entries) {
      const card = element("button", "cast-card");
      card.type = "button";
      const portrait = element("canvas");
      portrait.width = 34;
      portrait.height = 52;
      portrait.setAttribute("aria-hidden", "true");
      drawPortrait(portrait, id);
      card.style.setProperty("--accent", person.accent);
      card.append(portrait, element("span", "", person.name));
      if (person.detail) card.classList.add("reference");
      if (person.role) card.append(element("span", "cast-role", person.role));
      card.addEventListener("click", () => openClassmate(id));
      grid.append(card);
    }
    showDialog("高中那几年", [dialogTitle("同学录"), grid]);
  }

  function openClassmate(id) {
    const person = people[id];
    const photos = relatedPhotos(person);
    const grid = element("div", "album-grid");
    for (const memory of photos) {
      const card = element("button", "album-cell");
      card.type = "button";
      const photo = makePhoto(memory, "");
      photo.loading = "lazy";
      card.append(photo, element("span", "cell-title", memory.title));
      card.addEventListener("click", () => {
        markSeen(memory.id);
        showDialog(memory.chapter, [dialogTitle(memory.title), makePhoto(memory, "photo-large"), element("p", "photo-caption", memory.text)], () => openClassmate(id));
      });
      grid.append(card);
    }
    const portrait = element("canvas", "character-detail");
    portrait.width = 34;
    portrait.height = 52;
    portrait.setAttribute("aria-hidden", "true");
    drawPortrait(portrait, id);
    const detail = element("p", "portrait-detail", person.detail ?? "");
    detail.hidden = !person.detail;
    showDialog(person.role ? "同学录 · 老师" : "同学录", [dialogTitle(person.name), portrait, detail, grid], openCast);
  }

  function openPhoto(memory, fromAlbum) {
    showDialog(memory.chapter, [
      dialogTitle(memory.title),
      makePhoto(memory, "photo-large"),
      element("p", "photo-caption", memory.text),
    ], fromAlbum ? openAlbum : false);
  }

  function openLetter() {
    const page = element("article", "letter");
    page.append(dialogTitle("给二十岁的郝啵啵"));
    for (const line of letter) page.append(element("p", "", line));
    page.append(element("p", "sign-off", "全体高中老同学"));
    showDialog("生日当天", [page]);
  }

  function renderSound() {
    const button = byId("sound");
    button.setAttribute("aria-pressed", String(state.sound));
    button.title = state.sound ? "关闭音效" : "开启音效";
    setGlyph(button.querySelector("[data-icon]"), state.sound ? "sound" : "mute");
  }

  function renderMusic() {
    const playing = !music.paused && !music.error;
    musicButton.setAttribute("aria-pressed", String(playing));
    musicButton.title = playing ? "暂停背景音乐" : "播放背景音乐";
  }

  async function playMusic(reportFailure = false) {
    if (music.error) music.load();
    try {
      await music.play();
    } catch (error) {
      if (reportFailure && error.name !== "AbortError") {
        const message = "背景音乐暂时无法播放";
        musicButton.title = message;
        byId("announcement").textContent = message;
      }
    }
  }

  function playNotes(notes) {
    if (!state.sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
    notes.forEach((frequency, index) => {
      const time = audio.currentTime + 0.02 + index * 0.115;
      const note = audio.createOscillator();
      const volume = audio.createGain();
      note.type = "sine";
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, time);
      volume.gain.exponentialRampToValueAtTime(0.11, time + 0.016);
      volume.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
      note.connect(volume).connect(audio.destination);
      note.start(time);
      note.stop(time + 0.33);
    });
  }

  function playSchoolBell(timing = [0, .47, .94], fundamental = 821) {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    audio ??= new Audio();
    audio.resume().catch(() => {});
    const start = audio.currentTime + 0.04;
    timing.forEach(delay => {
      for (const [frequency, strength, decay] of [[fundamental, .10, .62], [1163, .055, .43], [1644, .032, .28], [2182, .018, .2]]) {
        const tone = audio.createOscillator();
        const level = audio.createGain();
        const when = start + delay;
        tone.frequency.value = frequency;
        level.gain.setValueAtTime(.0001, when);
        level.gain.exponentialRampToValueAtTime(strength, when + .007);
        level.gain.exponentialRampToValueAtTime(.0001, when + decay);
        tone.connect(level).connect(audio.destination);
        tone.start(when);
        tone.stop(when + decay + .01);
      }
    });
  }

  function setStoryInert(inert) {
    byId("site-header").inert = inert;
    byId("story-main").inert = inert;
  }

  function showOpening() {
    byId("opening").classList.remove("is-ending");
    byId("opening").hidden = false;
    byId("opening-caption").textContent = "";
    byId("opening-start").hidden = false;
    setStoryInert(true);
    window.scrollTo(0, 0);
    byId("opening-start").focus({ preventScroll: true });
  }

  function startStory() {
    const overlay = byId("opening");
    const start = byId("opening-start");
    if (start.hidden) return;
    start.hidden = true;
    void playMusic();
    try { playSchoolBell(); } catch { /* The visual cue remains available. */ }
    byId("opening-caption").textContent = "铃——铃——";
    window.setTimeout(() => {
      overlay.classList.add("is-ending");
      window.setTimeout(() => {
        overlay.hidden = true;
        setStoryInert(false);
        byId("chapter-title").focus({ preventScroll: true });
      }, reducedMotion.matches ? 0 : 530);
    }, 1510);
  }

  function restartStory() {
    if (transitioning) return;
    state = newStory(state);
    visitedMorning.clear();
    filmFast = false;
    filmPlaying = !reducedMotion.matches;
    if (wishesVideo.readyState) wishesVideo.currentTime = 0;
    photoStoryPlaying = true;
    music.pause();
    if (music.readyState) music.currentTime = 0;
    byId("confetti").replaceChildren();
    renderRoute();
    renderStage();
    showOpening();
    startStory();
  }

  document.querySelectorAll("[data-icon]").forEach(node => setGlyph(node, node.dataset.icon));
  byId("opening-start").addEventListener("click", startStory);
  byId("restart").addEventListener("click", restartStory);
  window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
  });
  byId("open-album").addEventListener("click", openAlbum);
  byId("last-photo").addEventListener("click", openAlbum);
  byId("open-cast").addEventListener("click", openCast);
  byId("dialogue-photo").addEventListener("click", () => {
    if (!dialoguePhoto) return;
    markSeen(dialoguePhoto);
    collect(dialoguePhoto);
    openPhoto(memoryById.get(dialoguePhoto), false);
  });
  byId("dialog-back").addEventListener("click", () => dialogBack?.());
  dialog.addEventListener("close", scheduleFilm);
  dialog.addEventListener("close", schedulePhotoStory);
  document.addEventListener("visibilitychange", scheduleFilm);
  document.addEventListener("visibilitychange", schedulePhotoStory);
  byId("lunch-photo").addEventListener("load", schedulePhotoStory);
  byId("lunch-photo").addEventListener("error", schedulePhotoStory);
  byId("lunch-next").addEventListener("click", () => void advancePhotoStory());
  byId("lunch-play").addEventListener("click", () => {
    photoStoryPlaying = !photoStoryPlaying;
    renderPhotoStory();
  });
  byId("lunch-save").addEventListener("click", () => {
    collect(chapters[state.chapter].lines[state.beat].photo);
    const button = byId("lunch-save");
    button.textContent = "已收藏";
    button.disabled = true;
  });
  reducedMotion.addEventListener("change", startSceneAnimation);
  byId("film-prev").addEventListener("click", () => moveFilm(-1));
  byId("film-next").addEventListener("click", () => moveFilm(1));
  byId("film-play").addEventListener("click", () => {
    if (!filmPlaying && state.filmFinished && state.filmIndex === state.filmQueue.length - 1) {
      state.filmIndex = 0;
      state.filmFinished = false;
    }
    filmPlaying = !filmPlaying;
    renderFilm();
  });
  byId("film-fast").addEventListener("click", () => {
    filmFast = !filmFast;
    renderFilm();
  });
  byId("film-collect").addEventListener("click", () => {
    collect(state.filmQueue[state.filmIndex]);
    renderFilm();
  });
  byId("wishes-replay").addEventListener("click", () => {
    wishesVideo.currentTime = 0;
    openWishes();
  });
  byId("wishes-retry").addEventListener("click", playWishesVideo);
  byId("wishes-skip").addEventListener("click", finishWishes);
  wishesVideo.addEventListener("ended", finishWishes);
  wishesVideo.addEventListener("error", showWishesError);
  wishesDialog.addEventListener("close", closeWishes);
  byId("advance").addEventListener("click", advance);
  music.addEventListener("playing", renderMusic);
  music.addEventListener("pause", renderMusic);
  music.addEventListener("error", renderMusic);
  musicButton.addEventListener("click", () => {
    if (music.paused || music.error) void playMusic(true);
    else music.pause();
  });
  byId("sound").addEventListener("click", () => {
    state.sound = !state.sound;
    renderSound();
    savePreferences();
    playNotes([587.33, 783.99]);
  });
  drawCover(byId("cover-art"));
  drawHero(byId("hero-art"));
  renderRoute();
  renderStage();
  renderProgress();
  renderSound();
  showOpening();
})();
