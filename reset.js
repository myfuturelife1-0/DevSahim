import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const form = document.getElementById("reset-form");
const message = document.getElementById("reset-message");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("new-password").value;
  if (password !== document.getElementById("confirm-password").value) {
    message.textContent = "Les mots de passe ne correspondent pas.";
    return;
  }
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    const { data: session } = await client.auth.getSession();
    if (!session.session) throw new Error("Lien expiré ou invalide. Demandez un nouveau lien.");
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
    const admin = new URLSearchParams(location.search).get("next") === "admin";
    location.assign(admin ? "admin.html" : "market/vendeur.html");
  } catch (error) {
    message.textContent = error.message || "Impossible de modifier le mot de passe.";
  } finally {
    button.disabled = false;
  }
});
