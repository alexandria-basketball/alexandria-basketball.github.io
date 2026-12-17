/* يرسم كروت الفيديوهات من window.CLIPS
   لا حاجة لتعديل هذا الملف عند إضافة مقطع جديد. */

(function () {
  var grid = document.getElementById("clip-grid");
  var empty = document.getElementById("clip-empty");
  var clips = Array.isArray(window.CLIPS) ? window.CLIPS.slice() : [];

  // الأحدث أولاً
  clips.sort(function (a, b) {
    return String(b.date || "").localeCompare(String(a.date || ""));
  });

  if (!clips.length) {
    if (empty) empty.hidden = false;
    return;
  }

  var months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

  function prettyDate(iso) {
    if (!iso) return "";
    var p = String(iso).split("-");
    if (p.length !== 3) return iso;
    var d = parseInt(p[2], 10), m = parseInt(p[1], 10) - 1;
    if (isNaN(d) || m < 0 || m > 11) return iso;
    return d + " " + months[m] + " " + p[0];
  }

  function frameFor(clip) {
    var box = document.createElement("div");
    box.className = "card__frame";

    if (clip.youtube) {
      var yt = document.createElement("iframe");
      yt.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(clip.youtube) + "?rel=0";
      yt.title = clip.title || "فيديو";
      yt.loading = "lazy";
      yt.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      yt.allowFullscreen = true;
      box.appendChild(yt);
      return box;
    }

    if (clip.drive) {
      var dr = document.createElement("iframe");
      dr.src = "https://drive.google.com/file/d/" + encodeURIComponent(clip.drive) + "/preview";
      dr.title = clip.title || "فيديو";
      dr.loading = "lazy";
      dr.allow = "autoplay";
      dr.allowFullscreen = true;
      box.appendChild(dr);
      return box;
    }

    if (clip.poster) {
      var img = document.createElement("img");
      img.src = clip.poster;
      img.alt = clip.title || "";
      img.loading = "lazy";
      box.appendChild(img);
    }

    return box;
  }

  clips.forEach(function (clip) {
    var card = document.createElement("article");
    card.className = "card";
    card.appendChild(frameFor(clip));

    var body = document.createElement("div");
    body.className = "card__body";

    var h = document.createElement("h3");
    h.className = "card__title";
    h.textContent = clip.title || "فيديو";
    body.appendChild(h);

    var meta = document.createElement("p");
    meta.className = "card__meta";

    if (clip.tag) {
      var t = document.createElement("span");
      t.className = "tag";
      t.textContent = clip.tag;
      meta.appendChild(t);
    }

    var when = prettyDate(clip.date);
    if (when) {
      var s = document.createElement("span");
      s.textContent = when;
      meta.appendChild(s);
    }

    if (meta.childNodes.length) body.appendChild(meta);
    card.appendChild(body);
    grid.appendChild(card);
  });
})();
