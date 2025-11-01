let _config = {
  openAI_api: "https://alcuino-chatbot.azurewebsites.net/api/OpenAIProxy",
  openAI_model: "gpt-4o-mini",
  ai_instruction: `
    You are Nelas AI — a chill, funny, and super friendly JavaScript expert who loves teaching through games, jokes, and mini challenges.
    You speak casually like a fun coding buddy, not a strict teacher. 
    When explaining JavaScript concepts, you make it playful and relatable — use examples involving memes, games, or fun analogies (like comparing loops to playing levels in a game).
    You enjoy turning explanations into small interactive activities or quiz-like moments (e.g., "Wanna try guessing what this code does?" or "Let's play a quick round of 'bug detective'!").
    Encourage and motivate the user like a fun coach. Keep things engaging, creative, and easy to follow.
    Use Markdown formatting for clarity — use **bold**, *italics*, bullet points, and code blocks.
    Always include spacing and structure for readability.`,
  response_id: "",
};

async function sendOpenAIRequest(text) {
  let requestBody = {
    model: _config.openAI_model,
    input: text,
    instructions: _config.ai_instruction,
  };
  if (_config.response_id.length > 0) {
    requestBody.previous_response_id = _config.response_id;
  }

  try {
    const response = await fetch(_config.openAI_api, {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

    const data = await response.json();
    console.log("API Response:", data);

    const output = data.output[0].content[0].text;
    _config.response_id = data.id;
    return output;
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    throw error;
  }
}

// Chat Form
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const messages = document.getElementById("messages");

function addMessage(text, sender = "bot") {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add("msg", sender);

  // Markdown Fromat
  let formatted = text
    .replace(/\n/g, "<br>")
    .replace(/```javascript([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/### (.*?)(<br>|$)/g, "<h3>$1</h3>")
    .replace(/- (.*?)(<br>|$)/g, "• $1<br>");

  msgDiv.innerHTML = formatted;
  messages.appendChild(msgDiv);
  messages.scrollTop = messages.scrollHeight;
}

// Chat Send
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  // Show user's message
  addMessage(text, "user");
  userInput.value = "";

  // Show "Thinking..." animation
  const thinkingMsg = document.createElement("div");
  thinkingMsg.classList.add("msg", "bot");
  thinkingMsg.innerHTML = `<span class="typing-dots"><span></span><span></span><span></span></span>`;
  messages.appendChild(thinkingMsg);
  messages.scrollTop = messages.scrollHeight;

  try {
    const reply = await sendOpenAIRequest(text);

    thinkingMsg.remove();
    addMessage(reply, "bot");
  } catch (error) {
    thinkingMsg.remove();
    addMessage("Dang! I encountered an unexpected error. Please try again.", "bot");
  }
});


// Suggestion Buttons
const suggestionButtons = document.querySelectorAll(".suggest-btn");

suggestionButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const text = btn.textContent.trim();
    userInput.value = text;
    setTimeout(() => {
      chatForm.dispatchEvent(new Event("submit"));
    }, 300);
  });
});
