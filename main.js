/* =========================================================
   AISVIP — interactions
   Plain vanilla JS, no dependencies.
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, scope) { return (scope || document).querySelector(sel); };
  var $$ = function (sel, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
  var format = new Intl.NumberFormat("en-IN");

  /* ---------- Preview notice ---------- */
  var notice = $("#notice");
  if (notice) {
    var dismissed = false;
    try { dismissed = localStorage.getItem("aisvip-notice") === "off"; } catch (err) { /* storage blocked */ }
    if (dismissed) notice.hidden = true;

    $$("[data-dismiss-notice]", notice).forEach(function (btn) {
      btn.addEventListener("click", function () {
        notice.hidden = true;
        try { localStorage.setItem("aisvip-notice", "off"); } catch (err) { /* ignore */ }
      });
    });
  }

  /* ---------- Mobile navigation ---------- */
  var header = $("#siteHeader");
  var nav = $("#primaryNav");
  var toggle = $(".nav-toggle");
  var mobileQuery = window.matchMedia("(max-width: 960px)");

  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open && mobileQuery.matches);
    if (open && header && mobileQuery.matches) {
      document.documentElement.style.setProperty("--nav-top", header.getBoundingClientRect().bottom + "px");
    }
    if (open) {
      var first = $("a", nav);
      if (first && mobileQuery.matches) first.focus({ preventScroll: true });
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });

    $$("a", nav).forEach(function (link) {
      link.addEventListener("click", function () { setNav(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        toggle.focus();
      }
    });

    var onBreakpoint = function () { if (!mobileQuery.matches) setNav(false); };
    if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", onBreakpoint);
    else mobileQuery.addListener(onBreakpoint);
  }

  /* ---------- Header shadow ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active section in nav ---------- */
  if ("IntersectionObserver" in window) {
    var links = $$('.nav__list a[href^="#"]');
    var sections = links.map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    }).filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          var match = link.getAttribute("href") === "#" + entry.target.id;
          if (match) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Counters ---------- */
  var counters = $$("[data-count]");
  function runCounter(el) {
    var target = Number(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    if (!target || Number.isNaN(target)) return;
    if (reduceMotion) { el.textContent = format.format(target) + suffix; return; }

    var start = null;
    var duration = 1400;
    function step(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format.format(Math.round(target * eased)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (counters.length && "IntersectionObserver" in window) {
    var countSpy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countSpy.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { countSpy.observe(c); });
  }

  /* ---------- Story dialog ---------- */
  var stories = {
    sunil: {
      heading: "Sunil's story",
      title: "“I used to hide my notebook.”",
      place: "Baran, Rajasthan",
      image: "assets/images/story-boy.jpg",
      alt: "A young boy smiling at a learning centre",
      paragraphs: [
        "Sunil joined the evening learning centre in 2022, two years behind his class in reading. His teacher remembers him sitting at the back with his notebook closed.",
        "The centre’s coordinator, Rekha, started with twenty minutes a day, just the two of them and a picture book. By the end of the first year he was reading aloud to the group. This year he began reading to his younger brother at home.",
        "“Nobody asked him to catch up faster than he could,” Rekha says. “We just kept the door open.”",
        "Learning centres like this one are funded by regular gifts. ₹2,500 keeps a centre running for a month, books included."
      ]
    },
    meera: {
      heading: "Meera's story",
      title: "“The clinic comes on Thursdays.”",
      place: "Sheopur, Madhya Pradesh",
      image: "assets/images/story-woman.jpg",
      alt: "A woman smiling in warm afternoon light",
      paragraphs: [
        "Before the mobile clinic, the nearest doctor was eighteen kilometres away and a full day’s travel. Meera Bai missed two check-ups during her second pregnancy.",
        "Now a clinic van visits her street every Thursday, staffed by a doctor and two community health workers who live in the same block. Meera has become one of them: she keeps the appointment register and reminds her neighbours the day before.",
        "“People trust her more than they trust us,” says Dr Anand, who runs the route. “That is the whole point.”",
        "A gift of ₹1,000 funds one village health camp, including medicines and staff time."
      ]
    },
    circle: {
      heading: "The Saturday Circle",
      title: "“We came for one Saturday.”",
      place: "East Delhi",
      image: "assets/images/story-volunteers.jpg",
      alt: "Volunteers packing food and supplies into boxes",
      paragraphs: [
        "The Saturday Circle started as five colleagues who wanted to do something useful with a free morning. Six years later they are thirty-one people, ranging from students to retired teachers.",
        "They pack learning kits, run reading hours and drive volunteers to field projects. The group decides together where the money goes, and AISVIP shares the receipts.",
        "“We are not saving anyone,” says founding member Arun. “We are just showing up, consistently. It turns out that is the rare thing.”",
        "Volunteer circles meet on the first Saturday of every month. Two hours is enough."
      ]
    }
  };

  var storyDialog = $("#storyDialog");
  if (storyDialog && typeof storyDialog.showModal === "function") {
    $$("[data-story]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var data = stories[btn.getAttribute("data-story")];
        if (!data) return;
        $("#storyTitle").textContent = data.heading;
        $("#storyPlace").textContent = data.place;
        var quote = document.createElement("p");
        quote.className = "story-dialog__quote";
        quote.textContent = data.title;
        var img = $("#storyImage");
        img.src = data.image;
        img.alt = data.alt;
        var body = $("#storyText");
        body.innerHTML = "";
        body.appendChild(quote);
        data.paragraphs.forEach(function (text) {
          var p = document.createElement("p");
          p.textContent = text;
          body.appendChild(p);
        });
        storyDialog.showModal();
      });
    });

    $$("[data-close-dialog]", storyDialog).forEach(function (btn) {
      btn.addEventListener("click", function () { storyDialog.close(); });
    });

    storyDialog.addEventListener("click", function (event) {
      if (event.target === storyDialog) storyDialog.close();
    });
  }

  /* ---------- Gallery lightbox ---------- */
  var galleryItems = $$(".gallery__item");
  var galleryDialog = $("#galleryDialog");
  if (galleryItems.length && galleryDialog && typeof galleryDialog.showModal === "function") {
    var current = 0;

    function showSlide(index) {
      current = (index + galleryItems.length) % galleryItems.length;
      var item = galleryItems[current];
      var img = $("#galleryImage");
      img.src = item.getAttribute("data-full");
      img.alt = $("img", item) ? $("img", item).alt : "";
      $("#galleryCaption").textContent = item.getAttribute("data-caption") + " — " + (current + 1) + " of " + galleryItems.length;
    }

    galleryItems.forEach(function (item, index) {
      item.addEventListener("click", function () {
        showSlide(index);
        galleryDialog.showModal();
      });
    });

    $("#galleryPrev").addEventListener("click", function () { showSlide(current - 1); });
    $("#galleryNext").addEventListener("click", function () { showSlide(current + 1); });

    galleryDialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { event.preventDefault(); showSlide(current - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); showSlide(current + 1); }
    });

    galleryDialog.addEventListener("click", function (event) {
      if (event.target === galleryDialog || event.target.classList.contains("dialog__inner--media")) {
        galleryDialog.close();
      }
    });

    $$("[data-close-dialog]", galleryDialog).forEach(function (btn) {
      btn.addEventListener("click", function () { galleryDialog.close(); });
    });
  }

  /* ---------- Story carousel ---------- */
  var track = $("[data-carousel]");
  if (track) {
    var prev = $("[data-carousel-prev]");
    var next = $("[data-carousel-next]");

    function cardStep() {
      var card = $(".story", track);
      if (!card) return 320;
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
      return card.getBoundingClientRect().width + gap;
    }

    function updateControls() {
      if (!prev || !next) return;
      var maxScroll = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= maxScroll;
    }

    if (prev && next) {
      prev.addEventListener("click", function () {
        track.scrollBy({ left: -cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
      });
      next.addEventListener("click", function () {
        track.scrollBy({ left: cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
      });
      track.addEventListener("scroll", updateControls, { passive: true });
      window.addEventListener("resize", updateControls);
      updateControls();
    }
  }

  /* ---------- Donation amount picker ---------- */
  var amountButtons = $$(".amount");
  var customAmount = $("#customAmount");
  var impact = $("#donateImpact");
  var donateStatus = $("#donateStatus");
  var selectedAmount = 2500;

  var impacts = {
    500: "₹500 covers books, stationery and a hot snack for one learning centre child for three months.",
    1000: "₹1,000 funds a mobile health camp for a village, medicines included.",
    2500: "₹2,500 funds a learning centre for a month, books included.",
    5000: "₹5,000 gives a women's collective seed capital, training and a market link."
  };

  function updateImpact(amount) {
    if (!impact) return;
    if (impacts[amount]) {
      impact.textContent = impacts[amount];
    } else if (amount) {
      impact.textContent = "₹" + format.format(amount) + " goes into the district fund, allocated by the local committee that knows the need.";
    } else {
      impact.textContent = "Choose an amount to see what it funds.";
    }
  }

  function selectAmount(amount, button) {
    selectedAmount = amount;
    amountButtons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    if (button) button.setAttribute("aria-pressed", "true");
    if (customAmount && Number(customAmount.value) !== amount) customAmount.value = button ? "" : amount || "";
    updateImpact(amount);
    if (donateStatus) {
      donateStatus.classList.remove("is-visible");
      donateStatus.textContent = "";
    }
  }

  amountButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      selectAmount(Number(button.getAttribute("data-amount")), button);
    });
  });

  if (customAmount) {
    customAmount.addEventListener("input", function () {
      var value = Number(customAmount.value);
      amountButtons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      selectedAmount = value;
      updateImpact(value);
    });
  }

  var donateContinue = $("#donateContinue");
  if (donateContinue) {
    donateContinue.addEventListener("click", function () {
      if (!selectedAmount || selectedAmount < 100) {
        if (donateStatus) {
          donateStatus.textContent = "Please choose or enter an amount of ₹100 or more.";
          donateStatus.classList.add("is-visible");
        }
        if (customAmount) customAmount.focus();
        return;
      }
      if (donateStatus) {
        donateStatus.textContent = "Thank you — your ₹" + format.format(selectedAmount) +
          " gift is not processed in this preview. Connect Razorpay or Stripe to accept payments, then this button can open a secure checkout.";
        donateStatus.classList.add("is-visible");
      }
    });
  }

  /* ---------- Contact form ---------- */
  var contactForm = $("#contactForm");
  if (contactForm) {
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function fieldError(name, message) {
      var holder = $('[data-error-for="' + name + '"]', contactForm);
      if (holder) holder.textContent = message || "";
      var input = $("#" + name);
      if (input) {
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
    }

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = $("#formStatus");
      var name = $("#name").value.trim();
      var email = $("#email").value.trim();
      var message = $("#message").value.trim();
      var consent = $("#consent").checked;
      var valid = true;

      fieldError("name", "");
      fieldError("email", "");
      fieldError("message", "");
      fieldError("consent", "");

      if (name.length < 2) { fieldError("name", "Please enter your name."); valid = false; }
      if (!emailPattern.test(email)) { fieldError("email", "Please enter a valid email address."); valid = false; }
      if (message.length < 10) { fieldError("message", "Please add a little more detail (at least 10 characters)."); valid = false; }
      if (!consent) { fieldError("consent", "Please tick the box so we can reply."); valid = false; }

      if (!valid) {
        status.textContent = "Please check the highlighted fields and try again.";
        status.className = "form-status is-error";
        var firstInvalid = $('[aria-invalid="true"]', contactForm);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      status.textContent = "Thanks, " + name.split(" ")[0] +
        " — your message looks good, but this preview form doesn't send yet. Connect it to AISVIP's inbox or a form service to receive enquiries.";
      status.className = "form-status is-success";
    });

    $$(".path a[data-interest]").forEach(function (link) {
      link.addEventListener("click", function () {
        var select = $("#interest");
        if (select) select.value = link.getAttribute("data-interest");
      });
    });
  }

  /* ---------- Newsletter ---------- */
  var newsletter = $("#newsletterForm");
  if (newsletter) {
    newsletter.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = $("#newsletterEmail");
      var status = $("#newsletterStatus");
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
      if (!ok) {
        status.textContent = "Please enter a valid email address.";
        status.className = "form-status is-error";
        email.focus();
        return;
      }
      status.textContent = "Thank you — field notes are not being sent from this preview yet.";
      status.className = "form-status is-success";
      email.value = "";
    });
  }

  /* ---------- Year ---------- */
  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
