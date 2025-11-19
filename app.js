const socket = io("https://securechat-backend-n739.onrender.com", {
    transports: ["websocket"]
});


const loginForm = document.getElementById('login-form');
const loginContainer = document.getElementById('login-container');
const chatScreen = document.getElementById('chat-screen');
const usernameInput = document.getElementById('username');
const roomIdInput = document.getElementById('room-id');
const currentRoom = document.getElementById('current-room');
const onlineCount = document.getElementById('online-count');
const chatMessages = document.getElementById('chat-messages');
const chatInputForm = document.getElementById('chat-input-form');
const chatInput = document.getElementById('chat-input');
const leaveRoomBtn = document.getElementById('leave-room');

let username = '';
let roomId = '';

// Login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    username = usernameInput.value.trim();
    roomId = roomIdInput.value.trim();
    if (!username || !roomId) return;

    socket.emit('join-room', { username, roomId });

    currentRoom.innerText = roomId;
    loginContainer.style.display = 'none';
    chatScreen.style.display = 'flex';
});

// Send message
chatInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const message = { username, roomId, text, timestamp };
    socket.emit('send-message', message);

    chatInput.value = '';
});

// Receive messages
socket.on('message', ({ username: sender, text, timestamp }) => {
    const messageEl = document.createElement('div');
    messageEl.classList.add('message');
    messageEl.classList.add(sender === username ? 'self' : 'other');
    messageEl.innerHTML = `${text} <span class="timestamp">${timestamp}</span>`;
    chatMessages.appendChild(messageEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
});

// Update online count
socket.on('room-users', (count) => onlineCount.innerText = count);

// User joined/left
socket.on('user-joined', ({ username: newUser, onlineCount: count }) => {
    onlineCount.innerText = count;
    const systemMsg = document.createElement('div');
    systemMsg.classList.add('message', 'other');
    systemMsg.style.background = 'transparent';
    systemMsg.style.textAlign = 'center';
    systemMsg.innerText = `${newUser} joined the room`;
    chatMessages.appendChild(systemMsg);
});

socket.on('user-left', ({ username: leftUser, onlineCount: count }) => {
    onlineCount.innerText = count;
    const systemMsg = document.createElement('div');
    systemMsg.classList.add('message', 'other');
    systemMsg.style.background = 'transparent';
    systemMsg.style.textAlign = 'center';
    systemMsg.innerText = `${leftUser} left the room`;
    chatMessages.appendChild(systemMsg);
});

// Leave room
leaveRoomBtn.addEventListener('click', () => {
    socket.emit('leave-room', { username, roomId });
    chatScreen.style.display = 'none';
    loginContainer.style.display = 'flex';
    chatMessages.innerHTML = '';
});
