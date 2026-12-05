const {
  useState,
  useEffect,
  useRef
} = React;

/* Starter prompts */
const STARTER_PROMPTS = [
  "Explain React hooks with a simple example",
  "Create a 7-day JavaScript practice plan",
  "What is the difference between let, const and var?",
  "Help me prepare for a frontend developer interview"
];

/* Create a new chat object */
function makeChat() {
  return {
    id:
      Date.now().toString() +
      Math.random().toString(16).slice(2),
    title: "New chat",
    messages: [],
    updatedAt: Date.now()
  };
}

/* Main application */
function App() {
  /* Load saved chats from browser storage. */
  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("nova_chats") || "[]"
      );
    } catch {
      return [];
    }
  });

  /* Store the currently open chat. */
  const [activeId, setActiveId] = useState(
    () => localStorage.getItem("nova_active") || ""
  );

  /* Chat input and loading state. */
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  /* Gemini API settings. */
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gemini-2.5-flash");

  /* Settings modal state. */
  const [showSettings, setShowSettings] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const [modelDraft, setModelDraft] =
    useState("gemini-2.5-flash");

  /* Light and dark theme state. */
  const [dark, setDark] = useState(true);

  /* References used for scrolling and the textarea. */
  const endRef = useRef(null);
  const textareaRef = useRef(null);

  /* Save state to local storage. */
  useEffect(() => {
    localStorage.setItem(
      "nova_chats",
      JSON.stringify(chats)
    );
  }, [chats]);

  useEffect(() => {
    if (activeId) {
      localStorage.setItem("nova_active", activeId);
    }
  }, [activeId]);

  /* Scroll to the newest message. */
  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [chats, loading]);

  /* Get the current chat and its messages. */
  const activeChat = chats.find(
    (chat) => chat.id === activeId
  );

  const messages = activeChat?.messages || [];

  /* Manage chats and API settings. */
  function createNewChat() {
    const chat = makeChat();

    setChats((previousChats) => [
      chat,
      ...previousChats
    ]);

    setActiveId(chat.id);
    setInput("");
  }

  function selectChat(id) {
    setActiveId(id);
  }

  function deleteChat(id, event) {
    event.stopPropagation();

    const remainingChats = chats.filter(
      (chat) => chat.id !== id
    );

    setChats(remainingChats);

    if (activeId === id) {
      setActiveId(
        remainingChats[0]?.id || ""
      );
    }
  }

  function updateChat(id, updater) {
    setChats((previousChats) =>
      previousChats.map((chat) =>
        chat.id === id
          ? updater(chat)
          : chat
      )
    );
  }

  function saveSettings() {
    setApiKey(keyDraft.trim());
    setModel(
      modelDraft.trim() ||
      "gemini-2.5-flash"
    );
    setShowSettings(false);
  }

  /* Send a message to the Gemini API. */
  async function sendMessage(textOverride) {
    const prompt =
      (textOverride ?? input).trim();

    if (!prompt || loading) {
      return;
    }

    if (!apiKey) {
      setKeyDraft("");
      setModelDraft(model);
      setShowSettings(true);
      return;
    }

    let chat = activeChat;

    if (!chat) {
      chat = makeChat();

      setChats((previousChats) => [
        chat,
        ...previousChats
      ]);

      setActiveId(chat.id);
    }

    const userMessage = {
      role: "user",
      text: prompt
    };

    const nextMessages = [
      ...(chat.messages || []),
      userMessage
    ];

    updateChat(chat.id, (currentChat) => ({
      ...currentChat,
      title: currentChat.messages.length
        ? currentChat.title
        : prompt.slice(0, 32),
      messages: nextMessages,
      updatedAt: Date.now()
    }));

    setInput("");
    setLoading(true);

    try {
      const contents = nextMessages.map(
        (message) => ({
          role:
            message.role === "assistant"
              ? "model"
              : "user",
          parts: [
            { text: message.text }
          ]
        })
      );

      const url =
        "https://generativelanguage.googleapis.com/" +
        "v1beta/models/" +
        `${encodeURIComponent(model)}:generateContent` +
        `?key=${encodeURIComponent(apiKey)}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048
          }
        })
      });

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message ||
          `API request failed (${response.status})`
        );
      }

      const answer =
        data.candidates?.[0]
          ?.content?.parts
          ?.map((part) =>
            part.text || ""
          )
          .join("")
          .trim();

      if (!answer) {
        throw new Error(
          "AI returned an empty response. " +
          "Please try again."
        );
      }

      updateChat(
        chat.id,
        (currentChat) => ({
          ...currentChat,
          messages: [
            ...currentChat.messages,
            {
              role: "assistant",
              text: answer
            }
          ],
          updatedAt: Date.now()
        })
      );
    } catch (error) {
      updateChat(
        chat.id,
        (currentChat) => ({
          ...currentChat,
          messages: [
            ...currentChat.messages,
            {
              role: "assistant",
              text:
                "Sorry, I couldn't get a response.\n\n" +
                `Error: ${error.message}\n\n` +
                "Check your API key, model name and " +
                "internet connection, then try again."
            }
          ],
          updatedAt: Date.now()
        })
      );
    } finally {
      setLoading(false);
    }
  }

  function copyText(text) {
    navigator.clipboard?.writeText(text);
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendMessage();
    }
  }

  /* Render the user interface. */
  return (
    <div className={`app ${dark ? "" : "light"}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">✦</div>

          <div>
            <h1>AI CHATBOT PROJECT</h1>
            <small>YOUR AI ASSISTANT</small>
          </div>
        </div>

        <button
          className="primary"
          onClick={createNewChat}
        >
          ＋
          <span className="new-label">
            New chat
          </span>
        </button>

        <input
          className="search"
          placeholder="Search chats..."
          onChange={(event) =>
            window.__novaSearch =
              event.target.value.toLowerCase()
          }
        />

        <div className="section-label">
          Recent conversations
        </div>

        <div className="chat-list">
          {chats
            .filter(
              (chat) =>
                !window.__novaSearch ||
                chat.title
                  .toLowerCase()
                  .includes(
                    window.__novaSearch
                  )
            )
            .map((chat) => (
              <div
                className={
                  `chat-item ` +
                  `${chat.id === activeId
                    ? "active"
                    : ""}`
                }
                key={chat.id}
                onClick={() =>
                  selectChat(chat.id)
                }
              >
                <span>◷</span>

                <span className="chat-title">
                  {chat.title}
                </span>

                <button
                  className="delete-chat"
                  title="Delete chat"
                  onClick={(event) =>
                    deleteChat(
                      chat.id,
                      event
                    )
                  }
                >
                  ×
                </button>
              </div>
            ))}

          {!chats.length && (
            <div className="empty-note">
              Your chats will appear here.
            </div>
          )}
        </div>

        <div className="side-bottom">
          <button
            className="ghost"
            onClick={() => {
              setKeyDraft("");
              setModelDraft(model);
              setShowSettings(true);
            }}
          >
            ⚙
            <span>API settings</span>
          </button>

          <button
            className="ghost"
            onClick={() =>
              setDark(
                (previousDark) =>
                  !previousDark
              )
            }
          >
            ☼
            <span>
              {dark
                ? "Light mode"
                : "Dark mode"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="main">
        <header className="topbar">
          <div className="topbar-title">
            ✦ &nbsp; AI Workspace
          </div>

          <div className="top-actions">
            <span
              className={
                `status ` +
                `${apiKey
                  ? "connected"
                  : "needed"}`
              }
            >
              {apiKey
                ? "● API connected"
                : "● API key needed"}
            </span>

            <button
              className="icon-btn"
              title="API settings"
              onClick={() => {
                setKeyDraft("");
                setModelDraft(model);
                setShowSettings(true);
              }}
            >
              ⚙
            </button>
          </div>
        </header>

        <section className="content">
          {messages.length === 0 ? (
            /* Welcome screen */
            <div className="welcome">
              <div className="welcome-orb">
                ✦
              </div>

              <h2>
                How can I{" "}
                <span className="gradient-text">
                  help you today?
                </span>
              </h2>

              <p>
                Ask questions, learn something
                new, brainstorm ideas or get
                help with your code. Your AI
                workspace is ready.
              </p>

              <div className="suggestions">
                {STARTER_PROMPTS.map(
                  (prompt, index) => (
                    <button
                      key={index}
                      className="suggestion"
                      onClick={() =>
                        sendMessage(prompt)
                      }
                    >
                      ✧ &nbsp;{prompt}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            /* Chat messages */
            <div className="messages">
              {messages.map(
                (message, index) => (
                  <div
                    className={
                      `message ` +
                      `${message.role === "user"
                        ? "user"
                        : "ai"}`
                    }
                    key={index}
                  >
                    <div
                      className={
                        `avatar ` +
                        `${message.role === "user"
                          ? "user"
                          : "ai"}`
                      }
                    >
                      {message.role === "user"
                        ? "You"
                        : "✦"}
                    </div>

                    <div className="bubble">
                      {message.text}

                      {message.role ===
                        "assistant" && (
                        <div className="message-actions">
                          <button
                            className="small-action"
                            onClick={() =>
                              copyText(
                                message.text
                              )
                            }
                          >
                            ▢ Copy answer
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {loading && (
                <div className="message ai">
                  <div className="avatar ai">
                    ✦
                  </div>

                  <div className="typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              )}

              <div ref={endRef}></div>
            </div>
          )}

          {/* Message composer */}
          <div className="composer-wrap">
            <div className="composer">
              <textarea
                ref={textareaRef}
                rows="1"
                value={input}
                onChange={(event) =>
                  setInput(
                    event.target.value
                  )
                }
                onKeyDown={handleKeyDown}
                placeholder={
                  "Message AI Chatbot... " +
                  "(Enter to send, " +
                  "Shift + Enter for new line)"
                }
              />

              <button
                className="send"
                onClick={() =>
                  sendMessage()
                }
                disabled={
                  loading ||
                  !input.trim()
                }
                title="Send message"
              >
                ➤
              </button>
            </div>

            <div className="disclaimer">
              Nova can make mistakes.
              Verify important information.
              &nbsp;•&nbsp;
              Powered by Gemini API
            </div>
          </div>
        </section>
      </main>

      {/* Settings modal */}
      {showSettings && (
        <div
          className="modal-backdrop"
          onClick={() =>
            setShowSettings(false)
          }
        >
          <div
            className="modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <h3>Connect your AI</h3>

            <p>
              Enter your Google Gemini API
              key to enable real AI replies.
              The key stays in this browser
              tab only and is not saved in
              chat history.
            </p>

            <label>Gemini API key</label>

            <input
              type="password"
              value={keyDraft}
              onChange={(event) =>
                setKeyDraft(
                  event.target.value
                )
              }
              placeholder="Paste your API key here"
              autoComplete="off"
            />

            <label>Model name</label>

            <input
              value={modelDraft}
              onChange={(event) =>
                setModelDraft(
                  event.target.value
                )
              }
              placeholder="gemini-2.5-flash"
            />

            <p>
              <strong>Privacy:</strong>{" "}
              This frontend sends prompts
              directly from your browser
              to Google's Gemini API.
              Do not use a private or
              production API key in a
              public website.
            </p>

            <div className="modal-actions">
              <button
                className="ghost"
                onClick={() =>
                  setShowSettings(false)
                }
              >
                Cancel
              </button>

              <button
                className="primary"
                onClick={saveSettings}
              >
                Save settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(<App />);
