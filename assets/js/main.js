document.addEventListener("DOMContentLoaded", () => {

  /* ===== Lien actif dans la navigation ===== */
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach(a => {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });

  /* ===== Menu mobile ===== */
  const burger = document.querySelector("[data-burger]");
  const drawer = document.querySelector("[data-drawer]");
  const closeBtn = document.querySelector("[data-close]");

  const openDrawer = () => {
    drawer.classList.add("open");
    burger.setAttribute("aria-expanded", "true");
    closeBtn && closeBtn.focus();
  };
  const closeDrawer = () => {
    drawer.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  };

  if (burger && drawer) {
    burger.addEventListener("click", openDrawer);
    closeBtn && closeBtn.addEventListener("click", closeDrawer);
    drawer.addEventListener("click", e => { if (e.target === drawer) closeDrawer(); });
    drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", closeDrawer));
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
  }

  /* ===== Formulaire → Google Sheets ===== */
  const form = document.getElementById("form");
  const status = document.getElementById("message");
  const submitBtn = document.getElementById("submit-button");

  const LEAD_URL = "https://www.expertsdemenagement.com/index.php";
  try {
    const g = new URLSearchParams(location.search).get("gclid");
    if (g) sessionStorage.setItem("gclid", g);
  } catch (e) {}

  const SCRIPT_URL ="https://script.google.com/macros/s/AKfycbyBDSiGYs7NqUAPRbUU-VjcnlqWBVTduqRJ36k8pHz82NFOJgMG3fvBfGNT2pKtEFnr/exec";

  if (form) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      submitBtn.disabled = true;
      status.className = "form-status";
      status.textContent = "Envoi de votre demande…";

      try {
        const fd = new FormData(form);
        const get = k => String(fd.get(k) || "").trim();
        const dateIso = get("date");
        const dateFr = dateIso ? dateIso.split("-").reverse().join("/") : "";
        let gclid = "";
        try {
          gclid = new URLSearchParams(location.search).get("gclid") || sessionStorage.getItem("gclid") || "";
        } catch (e2) {}

        // Même envoi que le formulaire d'expertsdemenagement.com :
        // base de leads, e-mail des leads et CRM (crm.expertdem.com + CRM IA Transports)
        const lead = new URLSearchParams({
          a: "submit",
          src: "iatransports.com",
          nom: get("Nom"),
          prenom: get("Prenom"),
          email: get("Email"),
          tel: get("Telephone").replace(/[\s.\-]/g, ""),
          departement_depart: get("Département chargement"),
          departement_arrivee: get("Département livraison"),
          cpville: "",
          cpvilleArr: "",
          adresse: get("Notes") ? "Message client : " + get("Notes") : "",
          property_type: get("Type de Résidence"),
          ascenseur: "",
          volume: get("Volume"),
          packs: get("Carton"),
          date_choice: dateFr ? "Date spécifique" : "Flexible",
          date_specifique: dateFr,
          date_du: "",
          date_au: "",
          villelp: location.pathname,
          terme: "IA Transports " + location.pathname,
          website: "",
          gclid: gclid
        });

        try { sessionStorage.setItem("ia_lead_email", get("Email")); } catch (e3) {}

        await Promise.allSettled([
          fetch(LEAD_URL, { method: "POST", mode: "no-cors", body: lead }),
          fetch(SCRIPT_URL, { method: "POST", body: fd })
        ]);
        window.location.href = "/merci.html";
      } catch (err) {
        console.error(err);
        status.className = "form-status error";
        status.textContent = "La demande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez, ou appelez-nous.";
        submitBtn.disabled = false;
      }
    });
  }

  /* ===== Date minimum = aujourd'hui ===== */
  const dateInput = document.getElementById("date");
  if (dateInput) {
    const t = new Date();
    dateInput.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  }

  /* ===== Année du copyright ===== */
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
});
