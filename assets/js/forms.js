(function () {
  function qs(form, sel) {
    return form.querySelector(sel);
  }

  function contactValue(form) {
    var email = (qs(form, '[name="email"]') || {}).value || "";
    var phone = (qs(form, '[name="phone"]') || {}).value || "";
    return { email: email.trim(), phone: phone.trim() };
  }

  function showStatus(form, message, kind) {
    var status = qs(form, ".form-status");
    if (!status) return;
    status.hidden = false;
    status.textContent = message;
    status.className = "form-status " + (kind || "");
  }

  function setBusy(form, busy) {
    var btn = qs(form, 'button[type="submit"]');
    if (!btn) return;
    btn.disabled = busy;
    btn.dataset.label = btn.dataset.label || btn.textContent;
    btn.textContent = busy ? "Sending…" : btn.dataset.label;
  }

  document.querySelectorAll("form.inquiry-form").forEach(function (form) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      showStatus(form, "", "");

      var honeypot = qs(form, '[name="fax_number"]');
      if (honeypot && honeypot.value) {
        return;
      }

      var contact = contactValue(form);
      if (!contact.email && !contact.phone) {
        showStatus(form, "Please add an email or a phone number so we can reply.", "error");
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = typeof value === "string" ? value.trim() : value;
      });

      setBusy(form, true);
      try {
        var response = await fetch("/api/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        var data = {};
        try {
          data = await response.json();
        } catch (err) {
          data = {};
        }

        if (!response.ok || !data.ok) {
          var fallback =
            data.error ||
            "We couldn't send this automatically. Email thebasementstudio401@gmail.com or call (401) 200-8012.";
          showStatus(form, fallback, "error");
          setBusy(form, false);
          return;
        }

        var success = form.parentElement.querySelector(".form-success");
        if (success) {
          var nameTarget = success.querySelector("[data-confirm-name]");
          if (nameTarget) nameTarget.textContent = payload.name || "there";
          form.hidden = true;
          success.hidden = false;
          success.focus();
        } else {
          showStatus(form, "Thanks. We've got your request.", "ok");
        }
      } catch (err) {
        showStatus(
          form,
          "We couldn't send this automatically. Email thebasementstudio401@gmail.com or call (401) 200-8012.",
          "error"
        );
        setBusy(form, false);
      }
    });
  });

  var picker = document.getElementById("intentPicker");
  if (picker) {
    var params = new URLSearchParams(window.location.search);
    var requested = params.get("intent");
    var forms = document.querySelectorAll("[data-intent-form]");
    function activate(intent) {
      forms.forEach(function (block) {
        block.hidden = block.getAttribute("data-intent-form") !== intent;
      });
      picker.querySelectorAll("[data-intent]").forEach(function (card) {
        card.classList.toggle("active", card.getAttribute("data-intent") === intent);
      });
    }
    picker.querySelectorAll("[data-intent]").forEach(function (card) {
      card.addEventListener("click", function (event) {
        event.preventDefault();
        activate(card.getAttribute("data-intent"));
        var target = document.getElementById("inquireForm");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    if (requested && document.querySelector('[data-intent-form="' + requested + '"]')) {
      activate(requested);
    }
  }
})();
