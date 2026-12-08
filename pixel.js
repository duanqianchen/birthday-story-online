(() => {
  const { people } = window.birthdayStory;
  const glyphs = {
    camera: ["...####.....","...####.....",".##########.","##........##","##..####..##","##.##..##.##","##.##..##.##","##..####..##","##........##",".##########."],
    album: ["..########..",".##......##.",".##.#....##.",".##...#..##.",".##..###.##.",".##.######..",".##......##.",".##########.","..########.."],
    mute: ["....##......","...###......","..####.#..#.",".#####..##..",".#####..##..","..####.#..#.","...###......","....##......"],
    sound: ["....##...#..","...###....#.","..####.#...#",".#####..#..#",".#####..#..#","..####.#...#","...###....#.","....##...#.."],
    music: ["......#.....","......###...","......#.##..","......#..#..","......#.....","...####.....","..#####.....","...###......"],
    heart: ["............","..###..###..",".##########.",".##########.","..########..","...######...","....####....",".....##....."],
    sun: [".....##.....","#....##....#",".#........#.","....####....","...######...","##.######.##","##.######.##","...######...","....####....",".#........#.","#....##....#",".....##....."],
    clock: ["...######...","..##....##..",".##..#...##.","##...#....##","##...###..##","##........##",".##......##.","..##....##..","...######..."],
    sparkle: [".....##.....",".....##.....","....####....","############","############","....####....",".....##.....",".....##....."],
    arrow: ["......##....",".......##...","........##..",".##########.",".##########.","........##..",".......##...","......##...."],
    back: ["....##......","...##.......","..##........",".##########.",".##########.","..##........","...##.......","....##......"],
    map: ["#...###...##","##.##.##.###","#.##...###.#","#..#...#...#","#..#.#.#...#","#..#...#...#","#.##...###.#","###.##.#.###","##...###...#"],
    lock: ["....####....","...##..##...","...#....#...","...#....#...","..########..","..########..","..###..###..","..###..###..","..########..","..########.."],
    check: [".........##.","........##..",".......##...",".##...##....","..##.##.....","...###......","....#......."],
    close: ["..#......#..","..##....##..","...##..##...","....####....",".....##.....","....####....","...##..##...","..##....##..","..#......#.."],
    chat: ["..########..",".##########.",".##......##.",".##.#.#..##.",".##......##.",".##########.","..########..","...###......","...#........"],
    bell: [".....##.....","....####....","...######...","...######...","...######...","..########..",".##########.",".....##....."],
    bowl: ["...#..#.#...","....#..#.#..","............",".##########.",".#........#.","..#......#..","...######...","....####...."],
    moon: ["....###.....","...###......","..###.......",".###........",".###.....#..",".####...##..","..#######...","...#####....","....###....."],
    leaf: ["..........#.",".......####.","....#######.","...####.###.","..####.###..","..###.###...","...#####....","..#.........",".#.........."],
    cake: [".....#......","....###.....",".....#......","..########..","..#.#.#.##..","..########..","..#......#..",".##########."],
    people: ["..###..###..","..###..###..","..###..###..","............",".####..####.","#####..#####","#####..#####"],
    play: ["...##.......","...####.....","...######...","...########.","...######...","...####.....","...##......."],
    pause: ["..###..###..","..###..###..","..###..###..","..###..###..","..###..###..","..###..###..","..###..###.."],
  };
  const glyphImages = {};

  function setGlyph(element, name) {
    if (!glyphImages[name]) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 12;
      const context = canvas.getContext("2d");
      const grid = glyphs[name];
      grid.forEach((row, y) => [...row].forEach((cell, x) => {
        if (cell === "#") context.fillRect(x, y + Math.floor((12 - grid.length) / 2), 1, 1);
      }));
      glyphImages[name] = `url("${canvas.toDataURL()}")`;
    }
    element.dataset.icon = name;
    element.style.setProperty("--glyph", glyphImages[name]);
  }

  function painter(canvas) {
    const context = canvas.getContext("2d");
    context.imageSmoothingEnabled = false;

    function rect(x, y, w, h, color) {
      context.fillStyle = color;
      context.fillRect(x, y, w, h);
    }

    function polygon(points, color) {
      context.fillStyle = color;
      context.beginPath();
      for (const [x, y] of points) context.lineTo(x, y);
      context.closePath();
      context.fill();
    }

    function text(value, x, y, size, color) {
      context.fillStyle = color;
      context.font = `bold ${size}px Consolas, monospace`;
      context.fillText(value, x, y);
    }

    return { context, rect, polygon, text };
  }

  function sparkles(p, marks, color) {
    for (const [x, y, size = 2] of marks) {
      p.rect(x - size, y, size * 2 + 1, 1, color);
      p.rect(x, y - size, 1, size * 2 + 1, color);
    }
  }

  function cloud(p, x, y, size, color = "#fff6de") {
    p.rect(x, y + size, size * 5, size, color);
    p.rect(x + size, y, size * 2, size * 2, color);
    p.rect(x + size * 3, y + 1, size, size * 2, color);
  }

  function tree(p, x, y, s, colors = ["#567d62", "#77a076", "#9aba83"]) {
    const { rect } = p;
    rect(x - s, y - s * 3, s * 2, s * 4, "#7d674e");
    rect(x - s * 3, y - s * 8, s * 6, s * 6, colors[0]);
    rect(x - s * 4, y - s * 7, s * 8, s * 4, colors[0]);
    rect(x - s * 3, y - s * 9, s * 5, s * 6, colors[1]);
    rect(x - s * 2, y - s * 10, s * 3, s * 7, colors[1]);
    rect(x - s * 3, y - s * 8, s * 4, s * 3, colors[2]);
    rect(x - s * 2, y - s * 9, s * 2, s, colors[2]);
    rect(x + s, y - s * 6, s, s, colors[2]);
  }

  function plant(p, x, y, s = 1) {
    const { rect } = p;
    rect(x + 6 * s, y - 16 * s, 2 * s, 15 * s, "#517a60");
    rect(x + 1 * s, y - 13 * s, 6 * s, 4 * s, "#76a774");
    rect(x + 8 * s, y - 19 * s, 6 * s, 5 * s, "#82ac75");
    rect(x + 8 * s, y - 10 * s, 5 * s, 3 * s, "#628f67");
    rect(x, y - 5 * s, 15 * s, 3 * s, "#d3916f");
    rect(x + 2 * s, y - 2 * s, 11 * s, 7 * s, "#b97560");
    rect(x + 3 * s, y - 2 * s, 3 * s, 6 * s, "#e2a27e");
  }

  function person(p, x, y, id, scale = 1, pose = {}) {
    const { context, rect } = p;
    const { hair, light, style, accessory, accent, outfit, build, collar, expression, glasses } = people[id];
    const shirt = pose.hoodie ? "#d0cfda" : outfit ?? "#91b7db";
    const seam = pose.hoodie ? "#a09eaf" : outfit ? "#82738b" : "#3d5579";
    const { blink = false, step = 0, hand = 0, sleep = false, back = false, mouth = false } = pose;
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    if (pose.flip) {
      context.translate(27, 0);
      context.scale(-1, 1);
    }
    if (sleep) {
      context.translate(5, 10);
      context.rotate(Math.PI / 5);
    }
    rect(5, 37, 15, 2, "#443d55");
    rect(7, 1, 12, 2, hair);
    rect(4, 3, 18, 14, hair);
    rect(5, 4, 14, 2, light);
    if (["wave", "lowpony"].includes(style)) {
      rect(3, 8, 5, style === "wave" ? 21 : 12, hair);
      rect(20, 8, 4, style === "wave" ? 23 : 12, hair);
      if (style === "wave") {
        rect(2, 20, 3, 7, light);
        rect(23, 24, 2, 5, hair);
      } else {
        rect(21, 15, 4, 9, hair);
      }
    }
    if (style === "bun") {
      rect(1, 10, 5, 7, hair);
      rect(0, 12, 3, 3, light);
    }
    if (style === "spike" || style === "tousled") {
      for (const [hx, hy] of [[5, 1], [10, 0], [16, 1], [20, 3]]) rect(hx, hy, 4, 4, hair);
    }
    if (style === "long") rect(4, 14, 18, 12, hair);
    if (style === "bob") rect(4, 14, 18, 6, hair);
    if (style === "curl") {
      rect(3, 5, 3, 5, hair);
      rect(21, 5, 3, 5, hair);
      rect(10, 0, 4, 5, light);
    }
    if (style === "pony") {
      rect(21, 8, 4, 6, light);
      rect(23, 12, 4, 8, hair);
    }
    const cheek = build === "wide" ? 1 : 0;
    rect(7 - cheek, 8, 13 + cheek * 2, 9, "#f1bf9b");
    rect(8 - cheek, 17, 11 + cheek * 2, 3, "#e4a881");
    rect(5, 11, 3, 4, "#e4a881");
    rect(19, 11, 3, 4, "#e4a881");
    rect(6, 7, 7, style === "buzz" ? 2 : 4, hair);
    rect(12, 7, 3, 2, hair);
    rect(15, 7, 5, 2, hair);
    if (["part", "wave", "bun", "lowpony"].includes(style)) {
      rect(12, 7, 3, 3, "#f1bf9b");
      rect(16, 7, 4, 3, hair);
    }
    if (["heavy", "fringe", "round"].includes(style)) {
      rect(7, 8, 13, style === "heavy" ? 3 : 2, hair);
      rect(11, 10, 2, 1, hair);
      rect(17, 10, 2, 1, hair);
    }
    if (["crew", "shaved"].includes(style)) {
      rect(7, 8, 13, 3, "#f1bf9b");
      rect(7, 8, 13, style === "shaved" ? 1 : 2, hair);
    }
    if (style === "swept") rect(9, 8, 7, 3, hair);
    if (style === "crop") rect(17, 7, 4, 4, hair);
    rect(10, 12, blink || sleep ? 3 : 2, blink || sleep ? 1 : 2, "#463d39");
    rect(16, 12, blink || sleep ? 3 : 2, blink || sleep ? 1 : 2, "#463d39");
    if (glasses || accessory === "glasses") {
      const rim = { wire: "#927a70", clear: "#b59890", brow: "#8f7774" }[glasses] ?? "#4c4148";
      const top = glasses === "brow" ? "#4c4148" : rim;
      for (const left of [7, 15]) {
        const square = glasses === "square";
        rect(left + (square ? 0 : 1), 10, square ? 6 : 5, 1, top);
        rect(left, 11, 1, 3, rim);
        rect(left + 5, 11, 1, 3, rim);
        rect(left + (square ? 0 : 1), 14, square ? 6 : 4, 1, rim);
      }
      rect(13, 11, 2, 1, rim);
    }
    rect(8, 15, 2, 1, "#da8c81");
    rect(18, 15, 2, 1, "#da8c81");
    rect(12, 16, expression === "grin" ? 5 : 3, mouth || expression === "grin" ? 2 : 1, "#a86e59");
    if (expression === "grin" && !mouth) rect(13, 16, 3, 1, "#fff1d6");
    rect(4 - cheek, 20, 18 + cheek * 2, 13, shirt);
    rect(2, 23, 4, 8, seam);
    rect(21, 23 - hand, 4, 8, seam);
    rect(3, 24, 3, 1, "#e1e8ef");
    rect(21, 24 - hand, 3, 1, "#e1e8ef");
    rect(9, 20, 9, 3, collar ?? "#dde6ef");
    rect(12, 23, 2, 10, collar ?? seam);
    if (id === "haoyiming") rect(11, 23, 5, 8, "#f6eae2");
    if (id === "tiantian") {
      rect(2, 23, 4, 7, shirt);
      rect(21, 23 - hand, 4, 7, shirt);
      for (const row of [24, 28, 31]) rect(5, row, 16, 1, "#d6c5ba");
      rect(12, 23, 1, 10, "#726171");
    }
    rect(17, 25, 3, 2, accent);
    rect(3, 31, 3, 3, "#efb994");
    rect(22, 31 - hand, 3, 3, "#efb994");
    rect(6, 33, 14, 7, "#52606b");
    rect(6 - step, 39 + step, 6, 4, "#3c3b51");
    rect(15 + step, 40 - step, 6, 3, "#3c3b51");
    if (accessory === "clip") rect(6, 8, 5, 2, accent);
    if (accessory === "scarf") rect(8, 20, 11, 3, accent);
    if (accessory === "cap") {
      rect(4, 1, 17, 5, accent);
      rect(10, 6, 14, 2, accent);
    }
    if (accessory === "peace") {
      rect(24, 20, 4, 6, "#f1bf9b");
      rect(23, 17, 1, 5, "#f1bf9b");
      rect(27, 16, 1, 6, "#f1bf9b");
    }
    if (accessory === "camera") {
      rect(20, 28, 9, 6, "#ad5786");
      rect(22, 29, 4, 4, "#f1a7c5");
      rect(23, 30, 2, 2, "#674c71");
    }
    if (accessory === "papers" && !pose.emptyHands) {
      rect(17, 25 - hand, 11, 7, "#e4d8c6");
      rect(18, 25 - hand, 10, 5, "#fff4dc");
      rect(20, 27 - hand, 5, 1, "#bfaebc");
    }
    const handheld = ["book", "milk", "chalk", "pencil", "bottle", "card", "fan", "melon"];
    if (!pose.emptyHands && handheld.includes(accessory)) {
      const width = ["pencil", "chalk"].includes(accessory) ? 2 : 6;
      rect(23, 27 - hand, width, 6, "#6d626f");
      rect(24, 27 - hand, width - 1, 5, accent);
      if (width > 2) rect(24, 29 - hand, width - 2, 1, "#fff0cb");
    }
    if (back) {
      rect(6, 7, 15, 10, hair);
      rect(8, 8, 11, 2, light);
      rect(8, 16, 10, style === "long" ? 8 : 3, hair);
      if (style !== "long") rect(10, 19, 6, 2, "#d9a68d");
      rect(8, 22, 11, 2, "#adc9e2");
      rect(9, 24, 10, 8, shirt);
      rect(16, 28, 3, 2, accent);
      if (accessory === "clip") rect(6, 8, 4, 2, accent);
    }
    if (pose.drapedJacket) {
      const wave = pose.drapedJacket;
      p.polygon([[4, 21], [23, 21], [27, 28], [24 + wave, 38], [9, 36], [1 + wave, 36]], "#4c6d9b");
      p.polygon([[7, 22], [21, 22], [24, 35], [10, 35], [4, 33]], "#8ab5d2");
      rect(5, 25, 18, 2, "#c0d2dc");
      rect(3, 31, 4, 1, "#c0d2dc");
      rect(22, 31, 4, 1, "#c0d2dc");
      p.text("〃", 11, 33, 7, "#324460");
    }
    if (pose.templeHand) {
      const height = pose.templeHand;
      rect(23, 14 + height, 4, 13 - height, seam);
      rect(21, 11 + height, 5, 5, "#efb994");
      rect(24, 10 + height, 2, 3, "#f1bf9b");
      if (pose.hoodie) rect(25, 6 + height, 1, 7, "#635683");
    }
    context.restore();
  }

  function actor(p, id, x, y, scale, time, offset, motion = "idle") {
    const cycle = time + offset * .37;
    const walking = motion === "walk";
    const stepping = Math.floor(cycle * 6) % 2;
    const talking = motion === "talk" || motion === "pass";
    const drift = walking ? Math.round(Math.sin(cycle * .75) * 34) : 0;
    const bob = walking ? stepping : Math.round(Math.sin(cycle * 3) * .65);
    const writing = motion === "write";
    const reading = motion === "read";
    const hand = talking ? Math.round((1 + Math.sin(cycle * 4)) * 2.5) : walking || writing || reading ? stepping * 2 : 0;
    p.rect(x + drift + 4, y + Math.round(41 * scale), Math.round(19 * scale), 2, "#5a4e6428");
    person(p, x + drift, y + bob, id, scale, {
      blink: cycle % 4.1 > 3.94, step: walking ? stepping * 2 - 1 : 0, hand,
      sleep: motion === "sleep", back: (writing || reading) && offset % 3 !== 0,
      mouth: reading && Math.floor(cycle * 5) % 3 === 0,
    });
    if (motion === "pass" && people[id].accessory !== "papers") {
      const reach = Math.round(Math.sin(cycle * 4) * 4);
      p.rect(x + 24 + reach, y + 29 - hand, 11, 5, "#fff1d7");
      p.rect(x + 26 + reach, y + 31 - hand, 6, 1, "#b2a3ae");
    }
  }

  function floor(p, y, colors) {
    const { rect, polygon } = p;
    rect(0, y, 420, 218 - y, colors[0]);
    for (const x of [-190, -55, 75, 205, 340, 475, 605]) {
      const center = 210 + (x - 210) / 3;
      polygon([[center, y], [center + 1, y], [x + 1, 218], [x, 218]], colors[1]);
    }
    for (const offset of [10, 26, 49, 81]) rect(0, y + offset, 420, 1, colors[1]);
  }

  function desk(p, x, y, w, d) {
    const { rect, polygon } = p;
    rect(x + 6, y + d + 3, 4, 20, "#617c73");
    rect(x + w - 8, y + d + 3, 4, 20, "#617c73");
    rect(x + 8, y + d + 12, w - 16, 3, "#617c73");
    rect(x + 5, y + d + 4, w - 9, 5, "#a07759");
    polygon([[x + 6, y], [x + w - 5, y], [x + w, y + d], [x, y + d]], "#c99565");
    polygon([[x + 7, y + 1], [x + w - 6, y + 1], [x + w - 2, y + d - 2], [x + 2, y + d - 2]], "#e5b883");
    rect(x, y + d - 1, w, 4, "#ba8c62");
    rect(x + 2, y + d - 2, w - 4, 1, "#f4d09a");
    rect(x + 11, y + 4, Math.floor(w / 4), 1, "#efc28f");
    rect(x + w - 21, y + Math.floor(d / 2), 16, 1, "#d8a476");
  }

  function notebook(p, x, y, w, cover = "#fff9df") {
    const { rect, polygon } = p;
    polygon([[x + 3, y], [x + w + 1, y - 1], [x + w, y + 10], [x, y + 11]], "#a6876d");
    polygon([[x + 4, y - 1], [x + w, y - 2], [x + w - 1, y + 8], [x + 1, y + 9]], cover);
    for (const offset of [1, 3, 5]) rect(x + 6, y + offset, w - 10, 1, "#7f928054");
  }

  const classroomSeats = [
    [[47, 116, "niuben"], [99, 116, "jiyao"], [158, 116, "ao"], [238, 116, "dahai"], [298, 116, "yingying"], [350, 116, "peng"]],
    [[29, 143, "haosuan"], [91, 143, "xiang"], [156, 143, "guang"], [242, 143, "ziheng"], [310, 143, "yichen"], [370, 143, "ludan"]],
    [[15, 177, "chenhan"], [85, 177, "mouse"], [153, 177, "haoyiming"], [251, 177, "saoyang"], [325, 177, "dun"], [399, 177, "haoyang"]],
  ];
  const lessonSeats = [
    classroomSeats[0].map(([x, y, id]) => [x, y, id === "niuben" ? "haosuan" : id]),
    classroomSeats[1].map(([x, y, id]) => [x, y, id === "haosuan" ? "niuben" : id === "guang" ? "ziheng" : id === "ziheng" ? "guang" : id]),
    classroomSeats[2],
  ];
  const napReaders = new Set(["niuben", "ludan", "ziheng"]);
  const napWakeSeats = [
    ["guang", 145, 112, 1], ["bing", 245, 149, 1.06], ["guangtou", 306, 114, 1.08],
  ];
  const napBreakSeats = [
    ["guang", 85, 115, 1.18], ["renji", 155, 102, 1.12], ["bing", 274, 130, 1.15],
    ["ziheng", 228, 172, 1.12], ["ao", 346, 163, 1.1],
  ];
  const recessActors = [
    ["tiantian", 87, 70, 1.12, "talk"], ["yingying", 128, 72, 1.08, "read"],
    ["bing", 179, 78, .87, "walk"], ["guang", 222, 96, .86, "idle"],
    ["haoyiming", 155, 102, .90, "walk"], ["dun", 257, 98, .86, "talk"],
    ["xiang", 308, 91, .93, "talk"], ["renji", 284, 103, 1, "talk"],
    ["yichen", 348, 100, 1.07, "talk"], ["dahai", 319, 110, .98, "idle"],
    ["niuben", 32, 136, 1.17, "talk"], ["ziheng", 67, 128, 1.18, "read"],
    ["haosuan", 113, 140, 1.15, "talk"], ["mouse", 86, 155, 1.10, "talk"],
    ["ao", 214, 141, 1.15, "talk"], ["chenhan", 282, 144, .98, "walk"],
  ];

  function classroom(p, mood, time, interaction = {}) {
    const { rect, polygon, text } = p;
    const night = mood === "evening";
    const nap = mood === "nap";
    const morning = mood === "morning";
    const recess = mood === "recess";
    const lesson = mood === "lesson";
    const waking = mood === "napWake";
    const napBreak = mood === "napBreak";
    rect(0, 0, 420, 218, night ? "#a0a0b4" : "#eae4df");
    polygon([[0, 0], [420, 0], [420, 32], [316, 19], [0, 28]], night ? "#777b9c" : "#c0c1cb");
    for (const x of [-60, 45, 139, 229, 322, 415]) {
      polygon([[x, 0], [x + 1, 0], [x * .7 + 53, 26], [x * .7 + 51, 26]], "#787a9b55");
    }
    for (const [x, w] of [[41, 60], [170, 72], [297, 53]]) {
      rect(x, 9, w, 4, night ? "#dfca9d" : "#f8eee5");
      rect(x + 2, 9, w - 4, 2, "#fff9e7");
    }
    rect(0, 91, 420, 28, night ? "#85899b" : "#c1c5d0");
    polygon([[332, 23], [420, 32], [420, 147], [332, 116]], night ? "#777d9c" : "#babfd0");
    floor(p, 116, night ? ["#aa98a4", "#877989"] : ["#d6bab0", "#b69cac"]);
    polygon([[0, 114], [333, 113], [361, 125], [0, 128]], night ? "#b5a1a9" : "#dbc6b9");
    rect(27, 31, 286, 16, "#9c5167");
    rect(28, 31, 285, 12, "#bc6270");
    rect(29, 32, 283, 1, "#de9394");
    p.context.font = 'bold 8px "Microsoft YaHei", sans-serif';
    p.context.fillStyle = "#fff0dc";
    p.context.fillText("•   以 笔 为 剑   书 写 青 春   •", 115, 41);
    rect(48, 48, 221, 51, "#686775");
    rect(51, 49, 216, 47, "#425a61");
    rect(53, 51, 213, 43, "#48636b");
    rect(50, 97, 219, 3, "#a8a2ab");
    text("x + y = 12", 76, 67, 9, "#d7dfd4");
    for (const [x, y, w] of [[68, 76, 37], [68, 82, 21], [69, 89, 45], [124, 65, 25], [127, 72, 19], [190, 70, 34], [192, 79, 28], [193, 87, 36]]) {
      rect(x, y, w, 1, "#c6d9d995");
    }
    polygon([[153, 88], [181, 88], [181, 66], [180, 66], [152, 86], [153, 87], [179, 68], [179, 87]], "#c7d6cb");
    rect(278, 51, 43, 39, "#797d94");
    rect(280, 53, 39, 34, night ? "#c7dbe5" : "#9eaabd");
    rect(282, 55, 35, 27, night ? "#929bab" : "#c3d0d4");
    if (night) {
      paintMovieScreen(p, time);
    }
    rect(11, 57, 13, 19, "#a6a5b7");
    rect(12, 58, 11, 13, "#ece2d8");
    rect(304, 100, 16, 14, "#b5a7a9");
    for (const [x, y, w, h] of [[347, 48, 34, 59], [389, 52, 35, 75]]) {
      rect(x, y, w, h, "#697994");
      rect(x + 3, y + 3, w - 6, h - 7, morning ? "#727a9d" : night ? "#565f87" : "#add1df");
      rect(x + 4, y + h - 24, w - 8, 19, morning ? "#a58ca1" : night ? "#62688b" : "#94b7af");
      rect(x + 4, y + 26, w - 7, 2, "#747e9c");
      rect(x + Math.round(w / 2), y + 3, 2, h - 8, "#c6cfda");
      if (night) sparkles(p, [[x + 10, y + 11], [x + 24, y + 21]], "#e4d5b8");
    }
    const wave = Math.round(Math.sin(time * 2.1) * 2);
    for (const [x, y, w, h] of [[338, 45, nap ? 29 : 9, 67], [376, 48, nap ? 26 : 10, 72], [409, 50, 13, 78]]) {
      polygon([[x, y], [x + w, y + 1], [x + w + wave, y + h], [x + wave, y + h - 4]], night ? "#59648a" : "#627fa7");
      rect(x + 2, y + 3, 2, h - 8, night ? "#7885a0" : "#8da9c6");
      if (w > 13) rect(x + 11, y + 6, 2, h - 9, "#a3b6ca88");
    }
    if (!night && !nap && !morning) {
      polygon([[347, 111], [371, 113], [304, 177], [247, 181]], "#fff0bd59");
      polygon([[392, 125], [421, 129], [371, 213], [301, 213]], "#fff0bd54");
      sparkles(p, [[320 + wave, 140], [351 - wave, 154], [384, 171], [326, 189]], "#fff0c7");
    }
    if (morning) {
      actor(p, "tiantian", 70, 77, 1.17, time, 1, "talk");
      desk(p, 61, 108, 57, 11);
      notebook(p, 71, 105, 24, "#e7e0ed");
      const wiping = interaction.id === "bing" ? interaction.elapsed : null;
      if (wiping !== null) {
        rect(191, 66, Math.min(62, Math.round(62 * wiping / 1.3)), 26, "#48636b");
        for (let n = 0; n < 5 && wiping < 1.6; n += 1) {
          const offset = Math.round(wiping * (8 + n * 3));
          rect(224 + n * 5 + offset, 68 + n + offset, 1, 1, "#e9dfcf");
        }
      }
      const wipeX = 231 + (wiping === null ? 0 : Math.round(Math.min(wiping, 1.3) * 12));
      person(p, wipeX, 70, "bing", 1.1, { back: true, hand: 10 + Math.round(Math.sin(time * 5) * 3) });
      rect(wipeX + 24, 87 + Math.round(Math.sin(time * 5) * 3), 7, 4, "#b9a5cb");
      const passing = interaction.id === "haoyiming" ? interaction.elapsed : null;
      const x = 167 + Math.round(Math.sin(time * 1.3) * 4);
      person(p, x, 115, "haoyiming", 1.18, { hand: passing === null ? 1 : 5, emptyHands: passing !== null });
      if (passing !== null && passing < 1) {
        const travel = Math.min(1, passing * 1.25);
        rect(x + 18 + Math.round(20 * travel), 139 + Math.round(55 * travel), 13 + Math.round(travel * 12), 6, "#fff5dd");
      }
    } else if (lesson) {
      const highlight = Math.floor(time * 1.2) % 2 === 0 ? "#eacc98" : "#d1b888";
      rect(151, 65, 32, 1, highlight);
      rect(151, 89, 32, 1, highlight);
      rect(149, 67, 1, 21, highlight);
      rect(184, 67, 1, 21, highlight);
      const pointing = Math.round(Math.sin(time * 3.1) * 3);
      person(p, 128, 72, "tiantian", 1.15, { hand: 12 + pointing, mouth: Math.floor(time * 5) % 3 === 0 });
      rect(157, 92 - pointing, 12, 2, "#f4e4bb");
    } else if (night) {
      person(p, 95, 85, "yingying", .95, { back: true, emptyHands: true });
      person(p, 230, 84, "bing", 1, { back: true, emptyHands: true });
    } else if (!nap && !recess && !waking && !napBreak) {
      actor(p, "tiantian", 69, 73, 1.06, time, 1, "talk");
      actor(p, "bing", 118, 69, 1.14, time, 3, "pass");
      actor(p, "wen", 273, 74, 1.05, time, 5, "idle");
    }
    const seats = lesson ? lessonSeats : classroomSeats;
    seats.forEach((row, rowIndex) => {
      const scale = [.72, .91, 1.12][rowIndex];
      const width = [41, 53, 64][rowIndex];
      row.forEach(([x, y, id], seat) => {
        const index = rowIndex * 6 + seat;
        const sleeping = (nap || (waking && index % 3 !== 0)) && !napReaders.has(id);
        const student = morning && id === "haoyiming" ? "renji" : id;
        const front = waking ? napWakeSeats : napBreak ? napBreakSeats : [];
        const hideStudent = front.some(([personId]) => personId === id) || (nap && id === "ludan") || (night && id === "bing");
        if (lesson) {
          lessonStudent(p, id, x, y, scale, time, index);
        } else if (night && id === "ziheng") {
          const lift = Math.round((1 + Math.sin(time * 2.3)) * 3);
          person(p, x - 12, y - 29, id, 1, { hand: 4 + lift, emptyHands: true });
          rect(x + 8, y - 10 - lift, 7, 7, "#f4edde");
          rect(x + 15, y - 9 - lift, 2, 4, "#f4edde");
        } else if (!recess && !sleeping && !hideStudent) {
          actor(p, student, x - Math.round(12 * scale), y - Math.round(34 * scale), scale, time, index, morning ? "read" : napBreak && index % 4 === 0 ? "talk" : "write");
        }
        desk(p, x - Math.round(width / 2), y, width, 10 + 2 * rowIndex);
        notebook(p, x - Math.round(width / 4), y + 2, Math.round(width * .41), seat % 2 === 0 ? "#f3e7ce" : "#dce2eb");
        if (morning && (index + Math.floor(time * 1.3)) % 6 === 0) {
          polygon([[x - 8, y + 6], [x - 4, y - 5], [x + 5, y - 4], [x + 1, y + 5]], "#fff4dc");
        }
        const stack = x + Math.round(width * .24);
        for (let layer = 0; layer < 2 + (index % 3); layer += 1) {
          rect(stack - layer % 2, y + 4 - layer * 2, 8 + rowIndex * 2, 2, ["#b18caa", "#8ca5c2", "#e9dbad"][layer % 3]);
        }
        if (seat % 3 === 0) {
          rect(x - Math.round(width / 2) + 5, y - 4, 4, 9, "#879eb4");
          rect(x - Math.round(width / 2) + 6, y - 5, 3, 2, "#dae1e5");
        }
        if (sleeping && !hideStudent) {
          p.rect(x - 12, y + 1, 22, 7, "#50688a");
          p.rect(x + 3, y - 2, 13, 9, people[id].hair);
          p.rect(x + 4, y + 4, 7, 2, "#d6a68d");
        }
        if (sleeping && !hideStudent && index % 4 === 0) {
          const drift = Math.round((time * 6 + index) % 10);
          text("z", x + 11, y - 12 - drift, 7, "#646989");
        }
        if (!nap && index % 5 === 0) rect(x - 3 + Math.round(Math.sin(time * 7 + index) * 3), y + 5, 5, 1, "#7e6787");
      });
    });
    desk(p, 166, 197, 93, 20);
    notebook(p, 184, 197, 44, "#fff3d8");
    rect(230, 199, 14, 2, "#7f7699");
    if (recess) paintRecess(p, time, interaction.pickedPortrait);
    if (nap || waking || napBreak) paintNap(p, time, mood);
    if (night || nap) rect(0, 0, 420, 218, night ? "#3e456020" : "#53678a1a");
    if (morning) rect(0, 0, 420, 218, "#303b671c");
  }

  function paintMovieScreen(p, time) {
    const { rect, polygon } = p;
    const slide = Math.floor(time / 2) % 3;
    rect(280, 53, 39, 34, "#647087");
    polygon([[118, 99], [217, 99], [252, 145], [91, 145]], "#e0b7da23");
    rect(113, 50, 110, 49, "#3d4157");
    rect(117, 53, 102, 43, ["#c080a9", "#8c8cb8", "#d39a96"][slide]);
    rect(158 + slide * 9, 60, 13, 11, "#f6dcac");
    polygon([[117, 83], [141, 64], [162, 84], [187, 71], [219, 83], [219, 96], [117, 96]], "#96678f");
    polygon([[117, 91], [145, 80], [165, 92], [198, 78], [219, 89], [219, 96], [117, 96]], "#e5aec5");
    rect(150, 91, 38, 1, "#fff1e2");
    rect(158, 93, 23, 1, "#fff1e2");
  }

  function paintNap(p, time, mood) {
    const { rect, polygon, text } = p;
    const motion = Math.round(Math.sin(time * 5) * 2);
    if (mood === "nap") {
      desk(p, 93, 104, 143, 10);
      p.context.save();
      p.context.translate(153, 89);
      p.context.rotate(Math.PI / 2);
      person(p, 0, 0, "me", .92, { blink: true, emptyHands: true });
      p.context.restore();
      rect(203, 102, 19, 15, "#7582a3");
      person(p, 194, 80, "renji", .9, { sleep: true, emptyHands: true });
      rect(312, 138, 27, 11, "#536e94");
      rect(317, 133, 14, 12, people.ludan.hair);
      rect(327, 138, 17, 10, "#f4c7cb");
      rect(328, 136, 4, 4, "#e99ca9");
      rect(339, 136, 4, 4, "#e99ca9");
      rect(333, 143, 6, 3, "#bb738a");
      rect(334, 144, 1, 1, "#75465e");
      rect(337, 144, 1, 1, "#75465e");
      return;
    }
    if (mood === "napWake") {
      for (const [id, x, y, scale] of napWakeSeats) {
        const elbow = id === "guangtou";
        person(p, x, y, id, scale, { hand: elbow ? 8 + motion : 0, blink: !elbow && time % 3 < 1, emptyHands: true });
        if (elbow) {
          rect(x + 25, y + 22 - motion, 13, 5, "#52698c");
          rect(x + 33, y + 19 - motion, 6, 4, "#e6b294");
          if (motion > 0) rect(x + 41, y + 21 - motion, 6, 1, "#a380a6");
        }
      }
      return;
    }
    for (const [id, x, y, scale] of napBreakSeats) {
      person(p, x, y, id, scale, { hand: 4 + motion, mouth: motion > 0, emptyHands: true });
    }
    rect(107, 133 - motion, 16, 18, "#634b64");
    rect(118, 134 - motion, 4, 16, "#eee4ca");
    rect(110, 139 - motion, 6, 1, "#d5b995");
    rect(174, 117 - motion, 28, 12, "#f6ddad");
    text("光光", 176, 126 - motion, 8, "#7d5276");
    polygon([[285, 166], [311, 145 + motion], [313, 148 + motion], [286, 168]], "#529397");
    rect(277, 154, 13, 15, "#6a94a6");
    rect(279, 156, 9, 11, "#cbd9ce");
    for (const offset of [2, 5, 8]) rect(279 + offset, 156, 1, 11, "#7a95a6");
    text("♪", 317, 144 - motion, 11, "#8d689a");
    for (const [x, color] of [[210, "#dba7b3"], [217, "#c0abd5"], [224, "#94beb6"]]) {
      polygon([[x, 174], [x + 13, 173], [x + 6, 189]], color);
    }
    rect(252, 184 - motion, 7, 11, "#f5ead2");
    rect(253, 182 - motion, 5, 3, "#9fb1cf");
    sparkles(p, [[375, 161 - motion], [381, 171]], "#f5ce88");
  }

  function lessonStudent(p, id, x, y, scale, time, index) {
    const left = x - Math.round(12 * scale);
    const top = y - Math.round(34 * scale);
    if (id === "niuben") {
      person(p, left, top, id, scale, { hoodie: true, templeHand: 2 + Math.round(Math.sin(time * 2) * 1), emptyHands: true, blink: time % 4 > 3.85 });
    } else if (id === "ziheng") {
      person(p, left, top + 4, id, scale, { blink: time % 5 > 4.83, emptyHands: true });
    } else if (id === "guang") {
      const scratching = time % 3.2 < 1.65;
      person(p, left, top, id, scale, { templeHand: scratching ? 3 + Math.round(Math.sin(time * 13)) : 0, emptyHands: true });
    } else {
      actor(p, id, left, top, scale, time, index, "write");
    }
  }

  function paintRecess(p, time, pickedPortrait) {
    const { rect, polygon, text } = p;
    crowd(p, time, recessActors);
    const pen = Math.round(Math.sin(time * 5) * 2);
    notebook(p, 111, 100, 21);
    rect(116 + pen, 101, 4, 1, "#b56e83");
    desk(p, 322, 141, 63, 12);
    for (const [x, y] of [[338, 139], [351, 143], [363, 138]]) {
      polygon([[x, y + 7], [x + 12, y + 7], [x + 6, y]], "#da746f");
      rect(x, y + 7, 12, 2, "#648f6f");
      rect(x + 5, y + 4, 1, 1, "#674751");
    }
    rect(289, 119, 8, 6, "#6d6989");
    rect(291, 120, 4, 4, "#ccccdc");
    desk(p, 43, 180, 74, 17);
    notebook(p, 66, 181, 27);
    const page = Math.round((Math.sin(time * 4) + 1) * 4);
    polygon([[79, 180], [79 + page, 174], [90 + page, 175], [90, 183]], "#fff1d8");
    text("?", 74, 134 - Math.round(Math.sin(time * 3) * 2), 10, "#79547c");
    desk(p, 230, 187, 61, 15);
    const portraitY = 178;
    if (!pickedPortrait) {
      rect(251, portraitY + 11, 13, 2, "#8b6b72");
      rect(252, portraitY, 11, 12, "#f6e1c4");
      rect(254, portraitY + 2, 7, 2, "#554758");
      rect(254, portraitY + 4, 7, 5, "#c89582");
      rect(254, portraitY + 5, 7, 1, "#5b495b");
    }
    desk(p, 331, 192, 66, 13);
    rect(351, 186, 26, 12, "#f8e9cd");
    rect(353, 187, 22, 7, "#a6b9df");
    rect(361, 189, 9, 2, "#ebe2d4");
    rect(362, 191, 2, 3, "#ebe2d4");
    rect(367, 191, 2, 3, "#ebe2d4");
    rect(356, 195, 15, 1, "#bd6e7e");
    if (pickedPortrait) sparkles(p, [[379, 188], [374, 182]], "#fff5d5");
  }

  function wakeView(p, time) {
    const { rect, polygon } = p;
    rect(0, 0, 420, 218, "#5b5974");
    rect(302, 0, 118, 110, "#8285a8");
    rect(324, 32, 96, 67, "#626d92");
    rect(366, 30, 5, 73, "#9f9eb7");
    rect(335, 63, 84, 3, "#9f9eb7");
    const wave = Math.round(Math.sin(time * 2.5) * 2);
    polygon([[307, 16], [332, 16], [337 + wave, 112], [310, 112]], "#506a9b");
    polygon([[327, 17], [329, 17], [333 + wave, 108], [331, 108]], "#7a92b4");
    rect(39, 17, 132, 7, "#eee6d9");
    rect(35, 28, 140, 4, "#dcd9e329");
    polygon([[27, 102], [335, 93], [420, 190], [420, 218], [0, 218], [0, 136]], "#b68d7c");
    polygon([[33, 105], [334, 97], [420, 192], [420, 213], [0, 213], [0, 140]], "#cfad97");
    polygon([[130, 111], [184, 114], [224, 108], [258, 176], [191, 182], [104, 177]], "#7c6c80");
    polygon([[133, 109], [186, 112], [226, 107], [252, 171], [190, 178], [107, 174]], "#f5ecd5");
    polygon([[185, 112], [186, 112], [191, 177], [188, 177]], "#bf9da1");
    for (const y of [127, 138, 149, 160]) {
      rect(134 - (y - 127) / 4, y, 39, 1, "#ad99a3");
      rect(199, y, 26 + (y - 127) / 3, 1, "#ad99a3");
    }
    rect(71, 185, 25, 3, "#687a9e");
    rect(91, 185, 5, 3, "#f5dbc7");
    rect(272, 189, 19, 1, "#805e68");
    rect(287, 188, 6, 1, "#805e68");
    polygon([[0, 163], [73, 173], [128, 218], [0, 218]], "#374b79");
    polygon([[0, 178], [39, 175], [93, 218], [0, 218]], "#6e93ba");
    polygon([[421, 175], [354, 173], [308, 218], [420, 218]], "#3f537e");
    polygon([[373, 184], [354, 181], [309, 218], [332, 218]], "#6e93ba");
  }

  function hallway(p, time) {
    const { rect, polygon } = p;
    rect(0, 0, 420, 218, "#e7e4e6");
    floor(p, 113, ["#d3c0b5", "#b4a6ac"]);
    polygon([[0, 0], [420, 0], [420, 17], [252, 43], [0, 31]], "#c0becb");
    for (const x of [22, 80, 139, 207, 270, 346, 406]) {
      polygon([[x, 0], [x + 1, 0], [x * .58 + 104, 41], [x * .58 + 103, 41]], "#9e9aa9");
    }
    polygon([[252, 43], [420, 17], [420, 174], [252, 117]], "#eee6dc");
    polygon([[252, 101], [420, 115], [420, 174], [252, 117]], "#c4cccb");
    for (const offset of [0, 9, 18]) {
      polygon([[253, 102 + offset], [420, 117 + offset * 2], [420, 118 + offset * 2], [253, 103 + offset]], "#abb5b8");
    }
    for (const [x, top, w, bottom] of [[262, 47, 27, 128], [305, 40, 43, 144], [366, 30, 54, 163]]) {
      polygon([[x, top], [x + w, top - 5], [x + w, bottom], [x, bottom - 7]], "#8d9da7");
      rect(x + 3, top + 4, w - 7, Math.round(w * .95), "#afc6cb");
      rect(x + Math.floor(w / 2), top + 4, 2, Math.round(w * .95), "#dce1dc");
      rect(x + 4, top + 17, w - 8, 2, "#dce1dc");
      rect(x + w - 10, top + Math.round(w * .95) + 12, 5, 2, "#eee0c3");
    }
    rect(33, 35, 126, 85, "#7f939f");
    rect(38, 39, 116, 76, "#c9e1df");
    cloud(p, 46, 45, 8, "#f6f1e6");
    cloud(p, 108, 53, 6, "#eff3e9");
    tree(p, 130, 109, 4);
    rect(38, 72, 116, 3, "#9fb0b8");
    for (const x of [72, 109, 138]) rect(x, 39, 3, 77, "#9fb0b8");
    rect(29, 118, 135, 4, "#a2a9b4");
    polygon([[41, 123], [123, 123], [193, 191], [46, 202]], "#fff3cf7d");
    rect(177, 58, 45, 30, "#b99787");
    rect(180, 61, 39, 24, "#efe2d4");
    for (const y of [66, 71, 76]) rect(185, y, 28, 1, "#bc9d9f");
    crowd(p, time, hallwayCast);
    const chatting = Math.floor(time * 1.25) % 2 === 0;
    person(p, 246, 122, "haoyiming", 1.17, { hand: chatting ? 3 : 0, mouth: chatting, emptyHands: true });
    person(p, 276, 117, "ludan", 1.3, { flip: true, hand: chatting ? 1 : 4, mouth: !chatting });
    for (const [x, y] of [[180, 185], [207, 163], [231, 144], [251, 128]]) {
      rect(x, y, 4, 220 - y, "#716c82");
      rect(x + 1, y + 4, 1, 215 - y, "#a7a0ae");
    }
    polygon([[151, 209], [250, 124], [256, 127], [156, 214]], "#554d60");
    polygon([[154, 208], [250, 125], [253, 126], [155, 209]], "#aea4b4");
    sparkles(p, [[55, 132], [118, 158], [79, 175]], "#fff2d9");
  }

  function bowl(p, x, y, s = 1) {
    const { context, rect, polygon } = p;
    context.save();
    context.translate(x, y);
    context.scale(s, s);
    polygon([[0, 2], [34, 2], [29, 13], [25, 16], [9, 16], [5, 13]], "#7c9c85");
    polygon([[0, 1], [34, 1], [34, 4], [30, 7], [4, 7], [0, 4]], "#e4ead2");
    rect(4, 2, 26, 3, "#a4714f");
    rect(7, 2, 20, 2, "#f7d780");
    for (const [dx, dy] of [[9, 1], [14, 3], [19, 2], [24, 4]]) rect(dx, dy, 4, 1, "#f7e4aa");
    rect(23, 1, 4, 2, "#79a477");
    rect(6, 7, 3, 5, "#adc5a3");
    rect(10, 13, 15, 1, "#abc2a6");
    context.restore();
  }

  function canteen(p, celebration, time) {
    const { rect, polygon, text } = p;
    rect(0, 0, 420, 218, "#e6e8cc");
    rect(0, 0, 420, 16, "#bdd0b4");
    rect(0, 16, 420, 4, "#f2efd3");
    floor(p, 123, ["#d7c1a0", "#b8aa8d"]);
    for (const x of [17, 130, 243]) {
      rect(x, 45, 102, 74, "#829b87");
      rect(x + 4, 49, 94, 61, "#b9d2bc");
      rect(x + 4, 90, 94, 20, "#9ab79c");
      rect(x, 93, 102, 7, "#e1d2a9");
      rect(x + 8, 30, 85, 15, "#6d927a");
      text(celebration ? "· · ·" : "•••", x + 34, 41, 10, "#faf1d0");
      for (const dx of [10, 30, 57, 78]) {
        rect(x + dx, 86, 9, 5, "#eee5c6");
        rect(x + dx + 2, 85, 6, 1, "#faf2d2");
      }
    }
    plant(p, 370, 116, 2);
    crowd(p, time, canteenCast);
    desk(p, -8, 164, 109, 24);
    desk(p, 180, 158, 155, 40);
    bowl(p, 232, 158, 1.6);
    bowl(p, 277, 173);
    polygon([[266, 189], [302, 181], [303, 182], [267, 191]], "#805b42");
    if (celebration) {
      rect(310, 150, 9, 19, "#fae0a7");
      rect(311, 153, 7, 10, "#cb9274");
      rect(324, 153, 9, 17, "#fae0a7");
      rect(325, 156, 7, 9, "#d1a05e");
    } else {
      for (const [i, x] of [248, 262, 270].entries()) {
        const lift = Math.floor((time * 9 + i * 4) % 15);
        polygon([[x, 152 - lift], [x + 1, 146 - lift], [x - 2, 142 - lift], [x, 142 - lift], [x + 3, 146 - lift], [x + 2, 152 - lift]], "#fff2d3b0");
      }
    }
  }

  function schoolyard(p, night, time) {
    const { rect, polygon } = p;
    rect(0, 0, 420, 218, night ? "#5d638c" : "#b6d9e6");
    if (night) {
      rect(301, 23, 16, 15, "#fae5b4");
      rect(306, 21, 13, 10, "#5d638c");
      sparkles(p, [[41, 30], [129, 47], [221, 33], [371, 41], [392, 65]], "#eae5cd");
    } else {
      cloud(p, 246 + Math.round(Math.sin(time * .5) * 13), 32, 9);
      cloud(p, 113 + Math.round(Math.sin(time * .3) * 12), 45, 7, "#eaf1e6");
    }
    rect(0, 109, 420, 109, night ? "#767c91" : "#9ebf96");
    polygon([[0, 153], [215, 112], [297, 110], [420, 168], [420, 218], [0, 218]], night ? "#9a8294" : "#d18d86");
    for (let row = 0; row < 4; row += 1) {
      polygon([[0, 153 + row * 17], [215, 112 + row * 8], [295, 110 + row * 8], [420, 157 + row * 18],
        [420, 159 + row * 18], [295, 111 + row * 8], [215, 113 + row * 8], [0, 155 + row * 17]], night ? "#f0d6c480" : "#f9e0c6");
    }
    polygon([[0, 130], [225, 108], [184, 118], [0, 176]], night ? "#a697a6" : "#ded2b1");
    rect(7, 69, 109, 52, night ? "#777891" : "#a68c8a");
    rect(11, 74, 99, 49, night ? "#9391a6" : "#e1c5ad");
    for (const x of [17, 35, 53, 71, 89]) {
      rect(x, 80, 11, 12, night ? "#f5cc8d" : "#a8bfc7");
      rect(x, 98, 11, 13, night ? "#c1a0a0" : "#98b3bb");
    }
    for (const [x, y, size] of [[22, 129, 6], [130, 121, 5], [177, 116, 4], [359, 122, 6], [396, 132, 8]]) {
      tree(p, x, y, size, night ? ["#505c76", "#65778b", "#839095"] : undefined);
    }
    for (const [x, y] of [[156, 125], [278, 126], [337, 153]]) {
      rect(x, y - 43, 2, 43, night ? "#65637d" : "#7d7c83");
      rect(x - 3, y - 43, 9, 4, night ? "#ffe7b0" : "#dfe3d5");
      if (night) {
        const glow = Math.round(Math.sin(time + x) * 2);
        polygon([[x - 3, y - 39], [x + 6, y - 39], [x + 22 + glow, y + 6], [x - 19 - glow, y + 6]], "#ffe6b033");
      }
    }
    crowd(p, time, night ? nightTrackCast : trackCast);
    if (night) {
      const stride = Math.floor(time * 6) % 2;
      const walk = Math.round(Math.sin(time * .8) * 12);
      const carryX = 123 + walk;
      person(p, carryX - 13, 115 + stride, "saoyang", .98, { emptyHands: true });
      person(p, carryX, 128 + stride, "yingying", 1.12, { step: stride * 2 - 1, hand: 4, emptyHands: true });
      rect(carryX + 3, 153 + stride, 10, 4, "#a9b6ca");
      rect(carryX - 9, 146 + stride, 8, 5, "#475779");
      const coatX = 287 + Math.round(Math.sin(time * .75) * 15);
      person(p, coatX, 135 + stride, "mouse", 1.22, { back: true, step: 1 - stride * 2, emptyHands: true, drapedJacket: stride + 1 });
    }
  }

  function landscape(p, isCampus, time) {
    const { rect, polygon } = p;
    rect(0, 0, 420, 218, isCampus ? "#c6d9ce" : "#b7d9dc");
    rect(0, 79, 420, 55, isCampus ? "#dfdebd" : "#d4e2c3");
    cloud(p, 35 + Math.round(Math.sin(time * .25) * 13), 31, 11);
    cloud(p, 153 + Math.round(Math.sin(time * .3) * 10), 47, 8, "#edebd5");
    cloud(p, 337, 21, 10);
    rect(298, 34, 25, 24, "#f9e6ad");
    rect(304, 30, 13, 32, "#f9e6ad");
    polygon([[0, 108], [42, 73], [86, 93], [113, 82], [180, 118], [228, 104], [279, 67], [321, 83], [359, 72], [420, 105], [420, 158], [0, 157]], "#a7bf94");
    rect(0, 124, 420, 94, "#a1bb86");
    for (const [x, y, size] of [[19, 133, 7], [361, 133, 7], [398, 137, 6], [207, 126, 5], [178, 129, 4]]) tree(p, x, y, size);
    if (!isCampus) {
      polygon([[0, 129], [98, 120], [160, 131], [161, 154], [104, 170], [123, 190], [82, 218], [0, 218]], "#83aeae");
      polygon([[0, 173], [75, 155], [126, 154], [161, 147], [161, 154], [104, 170], [123, 190], [82, 218], [0, 218]], "#79a5a8");
      for (const [x, y, w] of [[23, 141, 40], [59, 153, 53], [38, 182, 47], [18, 203, 58], [7, 191, 19], [84, 133, 46]]) rect(x, y, w, 1, "#cae1cf");
    }
    polygon([[241, 136], [320, 132], [419, 179], [420, 218], [112, 218]], isCampus ? "#d7b094" : "#dbc8a2");
    polygon([[246, 139], [321, 135], [396, 178], [161, 213], [132, 216]], "#e4cbaa");
    if (isCampus) {
      rect(204, 66, 129, 68, "#c6a88e");
      rect(212, 72, 116, 62, "#e1cdb0");
      rect(256, 51, 43, 83, "#e4ceb3");
      rect(252, 48, 51, 7, "#b38371");
      rect(199, 66, 134, 5, "#b38371");
      for (const x of [220, 233, 248, 301, 314]) {
        rect(x, 81, 8, 16, "#8eaaa1");
        rect(x, 104, 8, 15, "#96b1a4");
      }
      rect(265, 65, 25, 27, "#a4b6a8");
      rect(268, 105, 19, 29, "#7e9e93");
      rect(263, 101, 30, 5, "#b6967e");
    } else {
      rect(232, 96, 88, 9, "#e9ddbd");
      rect(239, 86, 73, 13, "#ede1bf");
      rect(247, 75, 57, 13, "#f0e5c9");
      rect(253, 69, 45, 7, "#d4c7aa");
      rect(264, 64, 23, 5, "#d7c7a8");
      rect(247, 100, 8, 39, "#eae0c6");
      rect(274, 100, 8, 39, "#ece2c7");
      rect(302, 100, 8, 39, "#eae0c6");
      rect(252, 100, 3, 37, "#baa994");
      rect(279, 100, 3, 37, "#baa994");
      rect(307, 100, 3, 37, "#baa994");
      rect(242, 136, 73, 6, "#c9bba3");
    }
    crowd(p, time, isCampus ? campusCast : tripCast);
    tree(p, 22, 207, 7);
    tree(p, 410, 207, 8);
    for (const [x, y] of [[143, 187], [162, 175], [186, 151], [58, 205], [381, 192], [357, 157], [345, 164]]) {
      rect(x, y, 3, 2, "#f6e8b1");
      rect(x + 1, y + 2, 1, 3, "#5d886b");
    }
    sparkles(p, isCampus ? [[67, 54], [129, 68], [364, 58]] : [[72, 136], [27, 171], [108, 149]], "#f8eed0");
  }

  function envelope(p, x, y, size = 1) {
    const { context, rect, polygon } = p;
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    rect(0, 0, 44, 30, "#8d7456");
    rect(1, 1, 42, 27, "#fbebca");
    polygon([[1, 26], [22, 9], [43, 26]], "#f1d6a6");
    polygon([[1, 2], [22, 21], [43, 2]], "#fff4d6");
    rect(19, 16, 6, 5, "#d1857c");
    rect(20, 21, 4, 2, "#d1857c");
    context.restore();
  }

  function party(p, phase, time) {
    const { rect, polygon, text } = p;
    rect(0, 0, 420, 218, "#dbc7b8");
    rect(0, 0, 420, 14, "#b8bda5");
    rect(0, 14, 420, 6, "#ead9c1");
    rect(0, 109, 420, 59, "#a8b6a0");
    floor(p, 158, ["#bba38b", "#a18b76"]);
    rect(24, 30, 104, 90, "#877f77");
    rect(29, 35, 94, 80, "#657e8e");
    rect(73, 35, 4, 80, "#c4ad93");
    rect(29, 76, 94, 4, "#c4ad93");
    rect(43, 46, 16, 15, "#f4ddac");
    rect(51, 44, 13, 10, "#657e8e");
    sparkles(p, [[43, 92], [89, 59], [112, 45], [106, 98]], "#fae8b4");
    for (const [i, x] of [137, 162, 187, 212, 237, 262, 287, 312, 337, 362, 387].entries()) {
      const y = 26 + Math.round(17 * Math.sin(i * Math.PI / 10));
      rect(x, y, 25, 1, "#867967");
      polygon([[x + 4, y + 1], [x + 20, y + 1], [x + 12, y + 16]], ["#e59d8d", "#ecca83", "#87a989", "#b298b1"][i % 4]);
    }
    for (const [i, [x, base, color]] of [[147, 73, "#d79999"], [169, 70, "#e5b67f"], [354, 85, "#d99991"], [379, 67, "#89af9a"]].entries()) {
      const y = base + Math.round(Math.sin(time * 1.6 + i) * 3);
      rect(x + 8, y, 12, 33, color);
      rect(x + 4, y + 4, 20, 23, color);
      rect(x + 1, y + 8, 26, 16, color);
      rect(x + 5, y + 8, 3, 7, "#f5d6bf");
      rect(x + 13, y + 32, 2, 22, "#9b897a");
    }
    plant(p, 37, 152, 2);
    rect(208, 62, 94, 33, "#b8a69a");
    rect(205, 60, 94, 31, "#f5e7c9");
    text("HAPPY", 238, 73, 10, "#9c685f");
    text("BIRTHDAY", 227, 85, 10, "#9c685f");
    crowd(p, time, partyCast);
    polygon([[77, 147], [346, 147], [383, 212], [42, 212]], "#a77562");
    polygon([[78, 145], [343, 145], [380, 204], [45, 204]], "#edcf99");
    polygon([[92, 148], [329, 148], [354, 200], [66, 200]], "#e7a995");
    for (const y of [153, 163, 173, 183, 193]) rect(76, y, 265, 1, "#f5c4a671");
    rect(157, 165, 111, 7, "#be8b7d");
    rect(160, 163, 105, 6, "#fff1cf");
    rect(173, 136, 80, 27, "#e3a282");
    rect(177, 132, 72, 11, "#fff0dd");
    rect(171, 137, 84, 8, "#fff0dd");
    rect(173, 152, 80, 5, "#f8d4ab");
    for (const [x, y, color] of [[183, 134, "#be7375"], [194, 136, "#cb876e"], [232, 134, "#c87677"], [241, 135, "#ca876e"]]) {
      rect(x, y, 5, 4, color);
      rect(x + 1, y - 2, 3, 2, "#82a17c");
    }
    text("20", 197, 132, 26, "#a86668");
    text("20", 196, 131, 26, "#d38285");
    if (phase === 1) {
      rect(191, 103, 42, 29, "#ffe6a554");
      for (const x of [200, 216]) {
        const flicker = Math.round(Math.sin(time * 13 + x));
        rect(x, 105 + flicker, 5, 7, "#eda95e");
        rect(x + 1, 103 + flicker, 3, 7, "#f5ca65");
        rect(x + 2, 106, 2, 4, "#fff2ba");
      }
      sparkles(p, [[184, 112], [237, 102], [224, 92]], "#ffe8a4");
    }
    envelope(p, 291, 164);
    sparkles(p, [[181, 97], [260, 99], [93, 135], [282, 177], [317, 151]], "#fff1c8");
  }

  const hallwayCast = [
    ["mouse", 184, 91, .79, "walk"], ["yingying", 216, 99, .85, "walk"],
    ["xiang", 78, 99, 1.25, "idle"], ["ao", 109, 95, 1.33, "talk"],
    ["jiyao", 320, 132, .87, "walk"], ["dahai", 374, 140, 1.11, "idle"],
  ];
  const canteenCast = [
    ["dahai", 207, 113, 1.05, "talk"], ["ludan", 155, 110, 1.07, "talk"], ["ziheng", 299, 93, .79, "idle"],
    ["yingying", 241, 103, .8, "walk"], ["dun", 348, 111, .94, "talk"], ["niuben", 37, 122, 1.04, "walk"],
    ["haoyiming", 94, 137, 1.05, "walk"], ["chenhan", 372, 157, 1.1, "talk"], ["masao", 61, 166, 1.07, "idle"],
  ];
  const tripCast = [
    ["xiaohui", 177, 121, .86, "talk"], ["menglei", 213, 133, .93, "talk"], ["mouse", 257, 135, .99, "talk"],
    ["bing", 280, 138, .9, "idle"], ["tiantian", 300, 135, .99, "idle"], ["ao", 325, 140, 1.0, "talk"],
    ["yingying", 348, 146, .95, "idle"], ["yichen", 371, 162, 1.12, "walk"], ["xiang", 145, 166, .92, "walk"],
  ];
  const campusCast = [
    ["ludan", 241, 118, 1.08, "talk"], ["me", 275, 126, 1.11, "talk"], ["dahai", 303, 137, .95, "idle"],
    ["dun", 334, 149, 1.05, "walk"], ["renji", 173, 154, .97, "walk"], ["yichen", 215, 143, .92, "walk"],
  ];
  const trackCast = [
    ["dahai", 198, 99, .9, "walk"], ["ludan", 140, 123, 1, "walk"], ["ziheng", 95, 138, 1.05, "walk"],
    ["niuben", 58, 143, 1.13, "walk"], ["yichen", 252, 135, 1.0, "talk"], ["jiyao", 300, 130, .94, "walk"],
  ];
  const nightTrackCast = [
    ["guang", 50, 111, .8, "walk"], ["haoyang", 246, 99, .86, "walk"], ["dahai", 365, 133, .95, "talk"],
  ];
  const partyCast = [
    ["xiang", 46, 91, 1.04, "idle"], ["yichen", 81, 100, 1.12, "talk"],
    ["haoyiming", 117, 91, 1.03, "talk"], ["niuben", 153, 103, 1.08, "idle"],
    ["dahai", 187, 91, 1.08, "talk"], ["ziheng", 224, 96, 1.01, "idle"],
    ["guang", 259, 97, 1.03, "idle"], ["tiantian", 295, 103, 1.15, "talk"],
    ["bing", 331, 93, 1.05, "talk"], ["ludan", 367, 101, 1.09, "talk"],
    ["mouse", 9, 126, 1.14, "talk"], ["yingying", 383, 136, 1.13, "idle"],
  ];
  function crowd(p, time, cast) {
    cast.forEach(([id, x, y, scale, motion], index) => actor(p, id, x, y, scale, time, index, motion));
  }
  const classroomCast = ["bing", "tiantian", "guang", "wen", ...classroomSeats.flatMap(row => row.map(seat => seat[2]))];
  const namesIn = cast => cast.map(([id]) => id);
  const sceneCast = {
    classroom: classroomCast, nap: classroomCast.filter(id => !["bing", "tiantian", "wen"].includes(id)), evening: classroomCast,
    morning: ["haoyiming", "tiantian", "bing", ...classroomSeats.flat().map(seat => seat[2] === "haoyiming" ? "renji" : seat[2])],
    recess: namesIn(recessActors),
    lesson: ["tiantian", ...lessonSeats.flat().map(seat => seat[2])],
    napWake: namesIn(napWakeSeats),
    napBreak: namesIn(napBreakSeats),
    hallway: [...namesIn(hallwayCast), "ludan", "haoyiming"], canteen: namesIn(canteenCast), celebration: namesIn(canteenCast),
    trip: namesIn(tripCast), campus: namesIn(campusCast), track: namesIn(trackCast),
    nightTrack: ["yingying", "saoyang", "mouse", ...namesIn(nightTrackCast)],
    birthday: namesIn(partyCast),
  };
  const scenes = {
    wake: wakeView,
    morning: (p, time, phase, interaction) => classroom(p, "morning", time, interaction),
    recess: (p, time, phase, interaction) => classroom(p, "recess", time, interaction),
    lesson: (p, time) => classroom(p, "lesson", time),
    classroom: (p, time) => classroom(p, "day", time),
    nap: (p, time) => classroom(p, "nap", time),
    napWake: (p, time) => classroom(p, "napWake", time),
    napBreak: (p, time) => classroom(p, "napBreak", time),
    evening: (p, time) => classroom(p, "evening", time),
    hallway,
    track: (p, time) => schoolyard(p, false, time),
    nightTrack: (p, time) => schoolyard(p, true, time),
    canteen: (p, time) => canteen(p, false, time),
    celebration: (p, time) => canteen(p, true, time),
    trip: (p, time) => landscape(p, false, time),
    campus: (p, time) => landscape(p, true, time),
    birthday: (p, time, phase) => party(p, phase, time),
  };

  function drawScene(canvas, scene, phase, time = 0, interaction) {
    scenes[scene](painter(canvas), time, phase, interaction);
  }

  function drawPortrait(canvas, id) {
    const p = painter(canvas);
    p.rect(0, 0, 34, canvas.height, "#f0e9f3");
    p.rect(0, 27, 34, canvas.height - 27, "#e4daec");
    sparkles(p, [[5, 7], [28, 6], [29, 20]], "#fff8e1");
    person(p, 3, 8, id);
  }

  function drawCover(canvas) {
    const p = painter(canvas);
    p.rect(0, 0, 78, 54, "#bad9d1");
    cloud(p, 10, 8, 4);
    cloud(p, 48, 8, 3);
    p.rect(54, 15, 10, 10, "#f7e5a9");
    p.polygon([[0, 38], [22, 23], [40, 36], [62, 28], [78, 34], [78, 54], [0, 54]], "#a7bf83");
    p.polygon([[0, 44], [44, 33], [78, 46], [78, 54], [0, 54]], "#77a083");
    sparkleCamera(p, 25, 16);
  }

  function sparkleCamera(p, x, y) {
    const { rect } = p;
    rect(x + 9, y, 13, 5, "#5a7460");
    rect(x + 2, y + 4, 28, 18, "#4f6e5c");
    rect(x, y + 7, 32, 12, "#4f6e5c");
    rect(x + 3, y + 6, 26, 13, "#f6e6bb");
    rect(x + 10, y + 7, 12, 12, "#8e9d78");
    rect(x + 12, y + 9, 8, 8, "#4f6e5c");
    rect(x + 13, y + 10, 3, 3, "#aec5ab");
    rect(x + 23, y + 7, 5, 3, "#d79770");
  }

  function drawHero(canvas) {
    const p = painter(canvas);
    p.context.clearRect(0, 0, 116, 58);
    p.rect(20, 46, 79, 4, "#dce6ce");
    p.rect(27, 50, 64, 3, "#e6ebd6");
    p.polygon([[20, 14], [61, 9], [67, 44], [25, 49]], "#91a88e");
    p.polygon([[22, 15], [60, 11], [65, 43], [26, 47]], "#fff5d6");
    p.polygon([[26, 18], [57, 15], [60, 37], [29, 40]], "#b4d5c4");
    p.polygon([[29, 38], [41, 27], [53, 34], [59, 30], [60, 37], [29, 40]], "#92b38d");
    envelope(p, 48, 22, 1);
    sparkleCamera(p, 30, 30);
    sparkles(p, [[15, 29, 3], [74, 13, 3], [101, 26, 3], [96, 43, 2], [14, 43, 1]], "#d2a469");
    sparkles(p, [[18, 10, 1], [92, 11, 1], [106, 34, 1]], "#80a48a");
  }

  window.pixelArt = { setGlyph, drawScene, drawPortrait, drawCover, drawHero, sceneCast };
})();
