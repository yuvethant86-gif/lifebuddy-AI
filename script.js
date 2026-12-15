
// LifeBuddy AI V1
// DailyMate-inspired interface

const $ = (id) => document.getElementById(id);

const userInput = $("userInput");
const chatMessages = $("chatMessages");
const language = $("language");

function loadData(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        console.warn("Local storage unavailable");
    }
}

let conversations = loadData("lifebuddy_chats", []);
let displayName = loadData("lifebuddy_name", "Buddy");
let currentChat = null;

// Splash screen

setTimeout(() => {
    $("splashScreen")?.remove();
}, 2800);

// Date and greeting

function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();

    let greeting = "Good evening";

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 17) {
        greeting = "Good afternoon";
    }

    $("currentDate").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    $("greeting").textContent =
        `${greeting}, ${displayName}.`;

    $("profileButton").textContent =
        displayName.charAt(0).toUpperCase();

    $("displayName").value = displayName;
}

updateGreeting();

// Page navigation

function showPage(page) {
    const target = $(page + "Page");

    if (!target) return;

    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(
        ".desktop-nav button, .bottom-nav button"
    ).forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "auto"
    });
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// New chat

function newChat() {
    currentChat = null;
    chatMessages.replaceChildren();
    userInput.value = "";

    showPage("chat");
    userInput.focus();
}

$("newChat").addEventListener("click", newChat);

document.querySelectorAll(
    '[data-action="new-chat"]'
).forEach(button => {
    button.addEventListener("click", newChat);
});

// Profile

$("profileButton").addEventListener("click", () => {
    showPage("profile");
});

$("saveProfile").addEventListener("click", () => {
    const name = $("displayName").value.trim();

    displayName = name || "Buddy";

    saveData("lifebuddy_name", displayName);

    updateGreeting();

    $("saveProfile").textContent = "Saved ✓";

    setTimeout(() => {
        $("saveProfile").textContent = "Save Profile";
    }, 1500);
});

// Light and dark mode

function setTheme(theme) {
    document.body.classList.toggle(
        "dark",
        theme === "dark"
    );

    saveData("lifebuddy_theme", theme);

    $("themeToggle").textContent =
        theme === "dark"
        ? "Light Mode"
        : "Dark Mode";
}

setTheme(loadData("lifebuddy_theme", "light"));

$("themeToggle").addEventListener("click", () => {
    setTheme(
        document.body.classList.contains("dark")
        ? "light"
        : "dark"
    );
});

$("lightMode").addEventListener("click", () => {
    setTheme("light");
});

$("darkMode").addEventListener("click", () => {
    setTheme("dark");
});

// Language selection

const placeholders = {
    English: "Ask anything...",
    Tamil: "உங்கள் கேள்வியைக் கேளுங்கள்...",
    Tanglish: "Enna help venum?"
};

language.value = loadData(
    "lifebuddy_language",
    "English"
);

function updateLanguage() {
    userInput.placeholder =
        placeholders[language.value] ||
        placeholders.English;

    saveData(
        "lifebuddy_language",
        language.value
    );
}

language.addEventListener("change", updateLanguage);

updateLanguage();

// Feature cards and quick tools

document.querySelectorAll("[data-prompt]").forEach(button => {
    button.addEventListener("click", () => {
        newChat();

        userInput.value = button.dataset.prompt;
        userInput.focus();
    });
});

// Display chat messages

function addMessage(role, content) {
    const message = document.createElement("div");

    message.className = `message ${role}`;
    message.textContent = content;

    chatMessages.appendChild(message);
}

// Demo replies
// Real AI integration will be added later

function getDemoReply() {
    if (language.value === "Tamil") {
        return "வணக்கம்! இது LifeBuddy AI சோதனைப் பதில். AI இணைப்பு இன்னும் செயல்படுத்தப்படவில்லை.";
    }

    if (language.value === "Tanglish") {
        return "Vanakkam! Idhu LifeBuddy AI demo reply. Real AI connection innum ready aagala.";
    }

    return "Welcome to LifeBuddy AI! This is a demo response. Real AI integration is coming later.";
}

// Send message

async function sendMessage() {
    const text = userInput.value.trim();

    if (!text) return;

    if (!currentChat) {
        currentChat = {
            id: Date.now().toString(),
            title: text.slice(0, 45),
            messages: []
        };

        conversations.unshift(currentChat);
    }

    const userMessage = {
        role: "user",
        content: text
    };

    const assistantMessage = {
        role: "assistant",
       content: await fetch("/api/chat", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        message: text
    })
})
.then(async res => {
    if (!res.ok) throw new Error("Server error");
    return (await res.json()).reply;
})
.catch(() => "Unable to connect. Please try again.")
    };

    currentChat.messages.push(
        userMessage,
        assistantMessage
    );

    addMessage("user", text);

    addMessage(
        "assistant",
        assistantMessage.content
    );

    userInput.value = "";

    saveData(
        "lifebuddy_chats",
        conversations
    );

    renderHistory();

    chatMessages.lastElementChild?.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

$("sendButton").addEventListener(
    "click",
    sendMessage
);

userInput.addEventListener("keydown", event => {
    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {
        event.preventDefault();
        sendMessage();
    }
});

// Open saved conversations

function openChat(id) {
    const chat = conversations.find(
        item => item.id === id
    );

    if (!chat) return;

    currentChat = chat;

    chatMessages.replaceChildren();

    chat.messages.forEach(message => {
        addMessage(
            message.role,
            message.content
        );
    });

    showPage("chat");
}

// Chat history

function renderHistory() {
    const sidebarHistory = $("chatHistory");
    const recentChats = $("recentChats");

    sidebarHistory.replaceChildren();
    recentChats.replaceChildren();

    if (conversations.length === 0) {
        sidebarHistory.textContent =
            "No conversations yet";

        recentChats.textContent =
            "Your conversations will appear here.";

        return;
    }

    conversations.forEach((chat, index) => {
        const button = document.createElement("button");

        button.textContent = chat.title;

        button.addEventListener("click", () => {
            openChat(chat.id);
        });

        sidebarHistory.appendChild(button);

        if (index < 4) {
            const recentButton =
                document.createElement("button");

            recentButton.textContent = chat.title;

            recentButton.addEventListener(
                "click",
                () => openChat(chat.id)
            );

            recentChats.appendChild(recentButton);
        }
    });
}

renderHistory();

console.log("LifeBuddy AI V1 UI loaded");
