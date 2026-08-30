const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");


// Add message to chat
function addMessage(message, sender) {

    const messageDiv = document.createElement("div");
    messageDiv.classList.add("message");

    if (sender === "user") {
        messageDiv.classList.add("user-message");
    } else {
        messageDiv.classList.add("bot-message");
    }

    const avatar = document.createElement("div");
    avatar.classList.add("avatar");

    avatar.textContent = sender === "user" ? "YOU" : "AI";

    const content = document.createElement("div");
    content.classList.add("message-content");

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    content.appendChild(paragraph);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    chatBox.appendChild(messageDiv);

    // Scroll to latest message
    chatBox.scrollTop = chatBox.scrollHeight;
}


// Send question to Flask backend
async function sendMessage() {

    const question = userInput.value.trim();

    // Don't send empty questions
    if (!question) {
        return;
    }

    // Display user's question
    addMessage(question, "user");

    // Clear input
    userInput.value = "";

    // Disable button while waiting
    sendButton.disabled = true;
    sendButton.textContent = "Thinking...";

    try {

        const response = await fetch("/ask", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        const data = await response.json();

        // Display chatbot answer
        addMessage(data.answer, "bot");

    } catch (error) {

        console.error("Error:", error);

        addMessage(
            "Sorry, something went wrong. Please try again.",
            "bot"
        );

    } finally {

        // Enable button again
        sendButton.disabled = false;
        sendButton.textContent = "Send";

        // Focus input
        userInput.focus();
    }
}


// Send button click
sendButton.addEventListener("click", sendMessage);


// Press Enter to send
userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});


// Focus input when page loads
window.addEventListener("load", function() {
    userInput.focus();
});