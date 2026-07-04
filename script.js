const messageList = document.querySelector("#messageList");
const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const sendButton = document.querySelector("#sendButton");
const resetButton = document.querySelector("#resetButton");
const suggestionButtons = document.querySelectorAll("[data-prompt]");

const initialMessages = [
  {
    role: "assistant",
    text: "Hi, I’m Nova. Try a starter prompt or ask me how this chatbot demo would plug into your product.",
    sources: ["offline demo", "scripted response engine"],
  },
];

let messages = [...initialMessages];
let isResponding = false;

const responseRules = [
  {
    terms: ["plan", "pricing", "support"],
    response:
      "For a support-plan flow, I’d ask two quick questions: expected monthly conversations and whether you need human handoff. Then I’d recommend Basic for FAQs, Growth for teams with analytics, and Enterprise when routing, security, or custom integrations matter.",
    sources: ["plan matcher", "conversation intake"],
  },
  {
    terms: ["executive", "summary", "benefits"],
    response:
      "Here’s the executive version: the chatbot gives customers instant answers, reduces repetitive tickets, and captures better intent data for your team. The demo is intentionally modular, so the same interface can later use a real model, a knowledge base, and CRM handoff.",
    sources: ["benefit summary", "demo scope"],
  },
  {
    terms: ["email", "follow-up", "demo"],
    response:
      "Subject: Thanks for taking a look. Thanks again for exploring the chatbot demo today. I’m happy to tailor the flow around your real support questions, brand voice, and handoff rules so the next version feels closer to production.",
    sources: ["sales assistant", "tone template"],
  },
  {
    terms: ["api", "backend", "real ai", "connect"],
    response:
      "To connect this to a real AI backend, I’d add a small server endpoint, pass the conversation history to the model, stream the response back into this UI, and keep the API key on the server. The current front end already separates message rendering from response generation, so the swap is straightforward.",
    sources: ["integration notes", "frontend contract"],
  },
];

function renderMessages() {
  messageList.innerHTML = "";

  messages.forEach((message) => {
    const row = document.createElement("article");
    row.className = `message-row ${message.role}`;

    const bubble = document.createElement("div");
    bubble.className = `message ${message.role}`;

    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.textContent = message.role === "assistant" ? "Nova" : "You";

    const text = document.createElement("p");
    text.textContent = message.text;

    bubble.append(meta, text);

    if (message.sources?.length) {
      const sourceList = document.createElement("div");
      sourceList.className = "source-list";
      message.sources.forEach((source) => {
        const chip = document.createElement("span");
        chip.textContent = source;
        sourceList.append(chip);
      });
      bubble.append(sourceList);
    }

    row.append(bubble);
    messageList.append(row);
  });

  messageList.scrollTop = messageList.scrollHeight;
}

function renderTyping() {
  const row = document.createElement("article");
  row.className = "message-row";
  row.id = "typingRow";

  const bubble = document.createElement("div");
  bubble.className = "message assistant";
  bubble.innerHTML = `
    <div class="message-meta">Nova</div>
    <div class="typing" aria-label="Nova is typing">
      <span></span><span></span><span></span>
    </div>
  `;

  row.append(bubble);
  messageList.append(row);
  messageList.scrollTop = messageList.scrollHeight;
}

function removeTyping() {
  document.querySelector("#typingRow")?.remove();
}

function getAssistantReply(prompt) {
  const normalized = prompt.toLowerCase();
  const match = responseRules.find((rule) =>
    rule.terms.some((term) => normalized.includes(term)),
  );

  if (match) {
    return match;
  }

  return {
    response:
      "I can help with that. In this demo, I’m using a lightweight scripted brain so everything works offline. For production, this same message flow can call an AI endpoint, search your help docs, and return grounded answers with citations.",
    sources: ["fallback response", "offline mode"],
  };
}

function setResponding(value) {
  isResponding = value;
  sendButton.disabled = value;
  suggestionButtons.forEach((button) => {
    button.disabled = value;
  });
}

function sendMessage(text) {
  const trimmed = text.trim();

  if (!trimmed || isResponding) {
    return;
  }

  messages.push({ role: "user", text: trimmed });
  renderMessages();
  messageInput.value = "";
  messageInput.style.height = "auto";
  setResponding(true);
  renderTyping();

  window.setTimeout(() => {
    const reply = getAssistantReply(trimmed);
    removeTyping();
    messages.push({
      role: "assistant",
      text: reply.response,
      sources: reply.sources,
    });
    renderMessages();
    setResponding(false);
    messageInput.focus();
  }, 720 + Math.min(trimmed.length * 9, 720));
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(messageInput.value);
});

messageInput.addEventListener("input", () => {
  messageInput.style.height = "auto";
  messageInput.style.height = `${messageInput.scrollHeight}px`;
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

suggestionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

resetButton.addEventListener("click", () => {
  messages = [...initialMessages];
  removeTyping();
  setResponding(false);
  renderMessages();
  messageInput.value = "";
  messageInput.style.height = "auto";
  messageInput.focus();
});

renderMessages();
