/* Digital twin chat: frontend for /api/chat (Vercel serverless → Claude). */
(() => {
  const panel = document.getElementById("chat-panel");
  const messagesEl = document.getElementById("chat-messages");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send");
  const contextEl = document.getElementById("chat-context");
  const closeBtn = document.getElementById("chat-close");
  const hudChatBtn = document.getElementById("hud-chat-btn");

  const history = []; // {role, content} pairs sent to the API

  function openChat() {
    window.__chatOpened = true;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    // Fade the narration out so the chat is the only text on screen
    document.body.classList.add("chat-open");
    updateContext();
    input.focus();
  }
  function closeChat() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("chat-open");
  }
  function updateContext() {
    const lvl = window.currentLevel;
    if (lvl) contextEl.textContent = `viewing: ${lvl.world} · ${lvl.title}`;
  }

  window.addEventListener("open-chat", openChat);
  window.addEventListener("level-change", updateContext);
  hudChatBtn.addEventListener("click", openChat);
  closeBtn.addEventListener("click", closeChat);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeChat();
  });

  function addMsg(text, cls) {
    const div = document.createElement("div");
    div.className = `msg ${cls}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || sendBtn.disabled) return;
    input.value = "";
    addMsg(text, "msg-user");
    history.push({ role: "user", content: text });

    sendBtn.disabled = true;
    const typing = addMsg("▮▮▮", "msg-typing");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-20),
          level: window.currentLevel ? window.currentLevel.id : null,
        }),
      });
      typing.remove();
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      addMsg(data.reply, "msg-bot");
      history.push({ role: "assistant", content: data.reply });
    } catch (err) {
      typing.remove();
      addMsg(
        "⚠ My twin is offline right now (the chat backend isn't reachable). " +
        "If you're Nick previewing locally: deploy to Vercel with ANTHROPIC_API_KEY set, or run `vercel dev`.",
        "msg-error"
      );
      history.pop(); // let the user retry the same question
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  });
})();
