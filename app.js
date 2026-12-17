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

  // بطاقة الفيديو: صورة غلاف + زر تشغيل، والتشغيل يحمّل المشغّل عند الطلب.
  // لو الغلاف مش راضي يتحمّل (معرّف غلط أو فيديو اتشال) تظهر رسالة عربية واضحة
  // بدل صفحة خطأ إنجليزية من جوجل.
  function frameFor(clip) {
    var box = document.createElement("div");
    box.className = "card__frame";

    var poster = "";
    if (clip.poster) {
      poster = clip.poster;
    } else if (clip.youtube) {
      poster = "https://i.ytimg.com/vi/" + encodeURIComponent(clip.youtube) + "/hqdefault.jpg";
    } else if (clip.drive) {
      poster = "https://drive.google.com/thumbnail?id=" + encodeURIComponent(clip.drive) + "&sz=w900";
    }

    function play() {
      var player;
      if (clip.youtube) {
        player = document.createElement("iframe");
        player.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(clip.youtube) + "?autoplay=1&rel=0";
        player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      } else if (clip.drive) {
        player = document.createElement("iframe");
        player.src = "https://drive.google.com/file/d/" + encodeURIComponent(clip.drive) + "/preview";
        player.allow = "autoplay";
      } else {
        return;
      }
      player.title = clip.title || "فيديو";
      player.allowFullscreen = true;
      box.innerHTML = "";
      box.appendChild(player);
    }

    function fallback() {
      box.innerHTML = "";
      var f = document.createElement("div");
      f.className = "card__fallback";
      var t = document.createElement("p");
      t.className = "card__fallback-title";
      t.textContent = clip.title || "فيديو";
      var m = document.createElement("p");
      m.className = "card__fallback-note";
      m.textContent = "الفيديو مش متاح دلوقتي — شوف باقي المقاطع على تيك توك.";
      f.appendChild(t);
      f.appendChild(m);
      box.appendChild(f);
    }

    if (!poster) {
      fallback();
      return box;
    }

    var img = document.createElement("img");
    img.className = "card__poster";
    img.src = poster;
    img.alt = clip.title || "";
    img.loading = "lazy";
    img.onerror = fallback;
    box.appendChild(img);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card__play";
    btn.setAttribute("aria-label", "تشغيل: " + (clip.title || "فيديو"));
    btn.addEventListener("click", play);
    box.appendChild(btn);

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
