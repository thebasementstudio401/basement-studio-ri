(function () {
  function qs(form, sel) {
    return form.querySelector(sel);
  }

  function showStatus(form, message, kind) {
    var status = qs(form, ".form-status");
    if (!status) return;
    status.hidden = !message;
    status.textContent = message;
    status.className = "form-status " + (kind || "");
  }

  function setBusy(form, busy) {
    var btn = qs(form, 'button[type="submit"]');
    if (!btn) return;
    btn.disabled = busy;
    btn.dataset.label = btn.dataset.label || btn.textContent;
    btn.textContent = busy ? "Sending…" : btn.dataset.label;
    form.setAttribute("aria-busy", busy ? "true" : "false");
  }

  function fieldMessage(field) {
    if (field.validity.valueMissing) {
      if (field.tagName === "SELECT") return "Please choose an option.";
      if (field.type === "email") return "Please add your email so we can reply.";
      return "Please complete this field.";
    }
    if (field.validity.typeMismatch && field.type === "email") {
      return "Please enter a valid email address.";
    }
    if (field.validity.typeMismatch) return "Please check this field.";
    return field.validationMessage || "Please check this field.";
  }

  function clearFieldError(field) {
    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    var wrap = field.closest(".field") || field.parentElement;
    var error = wrap && wrap.querySelector(".field-error");
    if (error) error.remove();
  }

  function showFieldError(field) {
    clearFieldError(field);
    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
    var wrap = field.closest(".field") || field.parentElement;
    if (!wrap) return;
    var error = document.createElement("p");
    error.className = "field-error";
    error.id = (field.id || field.name) + "-error";
    error.textContent = fieldMessage(field);
    field.setAttribute("aria-describedby", error.id);
    wrap.appendChild(error);
  }

  function validateForm(form) {
    var firstInvalid = null;
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      if (field.type === "hidden" || field.closest(".hp")) return;
      clearFieldError(field);
      if (!field.checkValidity()) {
        showFieldError(field);
        if (!firstInvalid) firstInvalid = field;
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  document.querySelectorAll("form.inquiry-form").forEach(function (form) {
    var started = qs(form, '[name="form_started_at"]');
    if (started) started.value = String(Date.now());

    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", function () {
        if (field.classList.contains("is-invalid") && field.checkValidity()) {
          clearFieldError(field);
        }
      });
      field.addEventListener("blur", function () {
        if (field.value || field.required) {
          if (!field.checkValidity()) showFieldError(field);
        }
      });
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      showStatus(form, "", "");

      if (!validateForm(form)) return;

      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = typeof value === "string" ? value.trim() : value;
      });
      if (payload.form_started_at) payload.form_started_at = Number(payload.form_started_at);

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
          showStatus(
            form,
            data.error ||
              "We couldn't send this automatically. Please email thebasementstudio401@gmail.com or call 401-200-8012 and we'll take care of you.",
            "error"
          );
          setBusy(form, false);
          return;
        }

        var success = form.parentElement.querySelector(".form-success");
        if (success) {
          var nameTarget = success.querySelector("[data-confirm-name]");
          var idTarget = success.querySelector("[data-confirm-id]");
          var nextTarget = success.querySelector("[data-confirm-next]");
          if (nameTarget) nameTarget.textContent = (payload.name || "there").split(" ")[0];
          if (idTarget) idTarget.textContent = data.confirmation_id || "";
          if (nextTarget) nextTarget.textContent = data.next_steps || "We'll reply by email.";
          form.hidden = true;
          success.hidden = false;
          success.focus();
        } else {
          showStatus(form, data.message || "Thanks. We've got your request.", "ok");
        }
      } catch (err) {
        showStatus(
          form,
          "We couldn't send this automatically. Please email thebasementstudio401@gmail.com or call 401-200-8012 and we'll take care of you.",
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
    if (requested === "events") requested = "event";
    if (requested === "studio") requested = "individual";
    var forms = document.querySelectorAll("[data-intent-form]");
    function currentValues() {
      var name = "";
      var email = "";
      forms.forEach(function (block) {
        if (block.hidden) return;
        var nameField = block.querySelector('[name="name"]');
        var emailField = block.querySelector('[name="email"]');
        if (nameField && nameField.value) name = nameField.value;
        if (emailField && emailField.value) email = emailField.value;
      });
      return { name: name, email: email };
    }
    function activate(intent) {
      var kept = currentValues();
      forms.forEach(function (block) {
        block.hidden = block.getAttribute("data-intent-form") !== intent;
        if (!block.hidden) {
          var nameField = block.querySelector('[name="name"]');
          var emailField = block.querySelector('[name="email"]');
          if (nameField && !nameField.value && kept.name) nameField.value = kept.name;
          if (emailField && !emailField.value && kept.email) emailField.value = kept.email;
        }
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
    } else {
      activate("business");
    }
  }
})();
