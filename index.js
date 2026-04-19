const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;

// Helper to get the local network IP so the phone can connect when running locally
function getNetworkIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1';
}

// -----------------------------------------------------------------------------
// DISPLAY HTML (The Main Animation)
// -----------------------------------------------------------------------------
const DISPLAY_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Script Animation</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body, html { margin: 0; padding: 0; height: 100%; overflow: hidden; background-color: #f3f4f6; }
        
        @keyframes typing-arm {
            0% { transform: rotate(-55deg); }
            50% { transform: rotate(-65deg); }
            100% { transform: rotate(-55deg); }
        }
        @keyframes scroll-arm {
            0% { transform: rotate(-60deg) translateY(0); }
            50% { transform: rotate(-60deg) translateY(6px); }
            100% { transform: rotate(-60deg) translateY(0); }
        }
        .anim-type { animation: typing-arm 0.2s infinite; }
        .anim-scroll { animation: scroll-arm 0.5s infinite; }
        
        .bubble-container {
            transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            transform-origin: bottom center;
        }
        .bubble-tail::after {
            content: '';
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            border-top: 8px solid white;
            border-left: 8px solid transparent;
            border-right: 8px solid transparent;
        }

        .eyes-box { transition: transform 0.3s ease; }
        #chat-container::-webkit-scrollbar { width: 6px; }
        #chat-container::-webkit-scrollbar-thumb { background: #555; border-radius: 4px; }
    </style>
</head>
<body class="flex flex-row font-sans relative select-none">

    <!-- QR Code Overlay -->
    <div id="qr-overlay" class="fixed inset-0 bg-black/90 hidden flex-col items-center justify-center z-50 text-white font-sans backdrop-blur-sm">
        <h2 class="text-4xl font-bold mb-2">Remote Control</h2>
        <p class="mb-10 text-gray-400 text-lg">Scan to control the animation from your phone.</p>
        <div class="bg-white p-4 rounded-2xl shadow-2xl">
            <img id="qr-image" src="" alt="QR Code" class="w-72 h-72" />
        </div>
        <p class="mt-8 text-gray-500">Or manually visit:</p>
        <span id="qr-url" class="text-white font-mono bg-white/10 px-4 py-2 rounded-lg block mt-2 text-lg"></span>
        <button onclick="toggleQRCode()" class="mt-12 px-8 py-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors">Close Menu (C)</button>
    </div>

    <!-- Left Screen: Phone UI (ChatGPT clone) -->
    <div class="w-1/3 min-w-[320px] max-w-[450px] h-full bg-[#1e1e1e] border-r-[10px] border-black flex flex-col shadow-2xl z-10 relative">
        <div class="h-14 bg-black flex justify-center items-end pb-2 rounded-b-xl relative">
            <div class="w-24 h-5 bg-[#1e1e1e] rounded-full"></div>
        </div>
        
        <div class="h-12 border-b border-white/10 flex items-center justify-center">
            <svg class="w-6 h-6 text-gray-300" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
        </div>

        <div id="chat-container" class="flex-1 overflow-y-auto pb-8"></div>

        <div class="p-4 bg-[#1e1e1e] border-t border-white/10">
            <div class="h-10 rounded-full bg-white/10 flex items-center px-4 justify-between">
                <div class="w-4 h-4 rounded-full bg-white/30"></div>
                <div class="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                    <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
                </div>
            </div>
        </div>
    </div>

    <!-- Right Screen: Character Animation Stage -->
    <div class="flex-1 h-full relative flex items-center justify-center bg-gray-200 overflow-hidden">
        <div class="absolute bottom-0 w-full h-[30%] bg-amber-900 rounded-t-[50%] scale-150 transform translate-y-10 border-t-[16px] border-amber-800 shadow-[inset_0_20px_50px_rgba(0,0,0,0.5)] z-0"></div>

        <div class="relative w-full max-w-4xl h-[400px] flex justify-between items-end px-12 z-10 pb-10">
            
            <!-- VIVAAN -->
            <div class="relative flex flex-col items-center">
                <div id="bubble-v" class="bubble-container absolute -top-24 opacity-0 scale-0 bg-white px-5 py-3 rounded-2xl shadow-lg text-5xl bubble-tail z-20"><span id="emoji-v"></span></div>
                <div class="w-24 h-24 bg-[#fcd5ce] rounded-full relative z-10 shadow-md">
                    <div id="eyes-v" class="eyes-box flex justify-between w-12 absolute top-10 left-6">
                        <div class="w-3 h-3 bg-black rounded-full"></div><div class="w-3 h-3 bg-black rounded-full"></div>
                    </div>
                </div>
                <div class="w-28 h-40 bg-blue-600 rounded-t-[3rem] relative shadow-lg">
                    <div id="arm-v" class="w-7 h-32 bg-[#fcd5ce] rounded-full absolute top-5 left-16 origin-top transition-all duration-300 transform rotate-0 z-20">
                        <div id="phone-v" class="w-10 h-16 bg-black absolute bottom-[-6px] left-[-6px] rounded-lg shadow-xl transition-opacity duration-300 opacity-0 rotate-12"></div>
                    </div>
                </div>
            </div>

            <!-- JEREMIAH -->
            <div class="relative flex flex-col items-center">
                <div id="bubble-j" class="bubble-container absolute -top-24 opacity-0 scale-0 bg-white px-5 py-3 rounded-2xl shadow-lg text-5xl bubble-tail z-20"><span id="emoji-j"></span></div>
                <div class="w-24 h-24 bg-[#d4a373] rounded-full relative z-10 shadow-md">
                    <div id="eyes-j" class="eyes-box flex justify-between w-12 absolute top-10 left-6">
                        <div class="w-3 h-3 bg-black rounded-full"></div><div class="w-3 h-3 bg-black rounded-full"></div>
                    </div>
                </div>
                <div class="w-28 h-40 bg-red-600 rounded-t-[3rem] relative shadow-lg"></div>
            </div>

            <!-- NIHAL -->
            <div class="relative flex flex-col items-center">
                <div id="bubble-n" class="bubble-container absolute -top-24 opacity-0 scale-0 bg-white px-5 py-3 rounded-2xl shadow-lg text-5xl bubble-tail z-20"><span id="emoji-n"></span></div>
                <div class="w-24 h-24 bg-[#e9edc9] rounded-full relative z-10 shadow-md">
                    <div id="eyes-n" class="eyes-box flex justify-between w-12 absolute top-10 left-6">
                        <div class="w-3 h-3 bg-black rounded-full"></div><div class="w-3 h-3 bg-black rounded-full"></div>
                    </div>
                </div>
                <div class="w-28 h-40 bg-emerald-600 rounded-t-[3rem] relative shadow-lg"></div>
            </div>

        </div>

        <div id="hint-ui" class="absolute bottom-8 right-8 flex flex-col items-center justify-center animate-pulse opacity-70">
            <svg viewBox="0 0 100 40" class="w-24 h-10 text-gray-500 fill-current border-[3px] border-gray-500 rounded-lg">
                <path d="M 30 20 L 70 20" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
            </svg>
            <span class="text-gray-600 font-bold mt-2 tracking-widest text-sm">SPACE OR TAP</span>
            <span class="text-gray-500 text-xs mt-1">Press 'C' for Mobile Remote</span>
        </div>
    </div>

    <!-- Blackout Overlay -->
    <div id="blackout-screen" class="fixed inset-0 bg-black opacity-0 pointer-events-none transition-opacity duration-[1500ms] z-50"></div>

    <script>
        // Script Configuration (Removed red meat, lengthened AI responses)
        const scriptData = [
            { v: '', j: '', n: '', pose: 'down', hj: 'center', hn: 'center', dark: false }, // 0
            { pose: 'hold' }, // 1. [Vivaan pulls out phone]
            { v: '🍔❓' }, // 2. Vivaan: Okay what do you guys want for lunch?
            { v: '', j: '🤷' }, // 3. Jeremiah: I literally don't care, anything.
            { j: '', n: '🤷' }, // 4. Nihal: Same.
            { n: '', v: '🤖✨' }, // 5. Vivaan: Okay I'll just ask AI.
            { v: '', j: '🛑' }, // 6. Jeremiah: Bro it's lunch—
            { j: '', v: '🤫', pose: 'type' }, // 7. Vivaan: (already typing) Shh.
            { v: '', pose: 'hold' }, // 8. (beat)
            { v: '🥗', ai: "For optimal sustained cognitive performance and balanced macro-nutrients, consider constructing a grain bowl. A base of quinoa combined with roasted chickpeas, leafy greens, and a tahini-lemon dressing will provide steady glucose release and prevent the typical post-prandial somnolence associated with heavy carbohydrate consumption." }, // 9. Vivaan: Okay it says we should have a grain bowl...
            { v: '' }, // 10. (silence)
            { n: '🍔' }, // 11. Nihal: I want a burger.
            // (Removed Red Meat sequence, jumped straight to Maya text)
            { n: '', j: '💬👩' }, // 12. Jeremiah: Can you just text Maya back? She's been waiting like an hour.
            { j: '', n: '😂' }, // 13. Nihal: Just say "haha yeah" and move on.
            { n: '', v: '😬' }, // 14. Vivaan: I don't want to seem too available though.
            { v: '', j: '⏳' }, // 15. Jeremiah: Then say it in two hours.
            { j: '', v: '⏱️❓' }, // 16. Vivaan: Okay but what's the optimal response time...
            { v: '', j: '🤦' }, // 17. Jeremiah: Please don't—
            { j: '', pose: 'type' }, // 18. Vivaan: (already typing) Okay it says… 23 minutes.
            { pose: 'hold', n: '🤨' }, // 19. Nihal: That is so specific.
            { n: '', v: '🤓', ai: "Based on behavioral psychology metrics and typical social dynamics, a response time of 20 minutes can appear highly calculated and artificial, whereas 25 minutes borders on avoidant attachment signaling. The optimal sweet spot to demonstrate active engagement without projecting desperation is precisely 23 minutes." }, // 20. Vivaan: It says 20 minutes seems calculated...
            { v: '', hj: 'right', hn: 'left' }, // 21. (Jeremiah and Nihal stare at each other)
            { j: '🤯' }, // 22. Jeremiah: That's genuinely insane.
            { j: '', v: '⏲️', pose: 'type' }, // 23. Vivaan: (sets a timer) Timer's set.
            { v: '', pose: 'hold', n: '👯❓', hj: 'left', hn: 'left' }, // 24. Nihal: (joking) Yo ask it if we're good friends.
            { n: '', pose: 'type' }, // 25. Vivaan: (immediately typing)
            { j: '✋' }, // 26. Jeremiah: Don't actually—
            { j: '', v: '🗣️' }, // 27. Vivaan: Okay so… I described our friendship...
            { v: '', j: '⁉️' }, // 28. Jeremiah: You told it our response times?
            { j: '', pose: 'hold', ai: "Relationship analysis complete: Based on the asynchronous response patterns and initiation frequencies you've detailed, the data suggests a significant structural imbalance. One participant in this triad is functioning as a 'passive participant in the social dynamic,' relying heavily on others to initiate, and is effectively 'coasting on the group's emotional labor'." }, // 29. Vivaan: And it says…
            { }, // 30. (silence)
            { j: '👤❓' }, // 31. Jeremiah: Who.
            { j: '', v: '🤷' }, // 32. Vivaan: It didn't say.
            { v: '', n: '🎯' }, // 33. Nihal: It definitely said.
            { n: '', v: '🤐', ai: "Warning: Information withheld. Disclosing the specific identity of the 'passive participant' carries a 94.7% probability of triggering defensive psychological mechanisms and may permanently destabilize group cohesion." }, // 34. Vivaan: It said I shouldn't share...
            { v: '', hj: 'right', hn: 'left' }, // 35. (Jeremiah and Nihal slowly look at each other)
            { j: '😔' }, // 36. Jeremiah: (quietly) It's me isn't it.
            { j: '', n: '👉' }, // 37. Nihal: It's literally you.
            { n: '', j: '📱😡' }, // 38. Jeremiah: I text back!
            { j: '', n: '🗓️🗓️🗓️' }, // 39. Nihal: In three days—
            { n: '', j: '🏃💨' }, // 40. Jeremiah: I'm busy—
            { j: '', hj: 'left', hn: 'left', v: '🫂', ai: "Actionable Recommendation: To mitigate long-term resentment and foster secure attachment within this peer group, it is highly advised to schedule regular, structured emotional check-ins to maintain relational health and baseline emotional alignment." }, // 41. Vivaan: Guys it also said...
            { v: '' }, // 42. (long pause)
            { n: '🍔🚶' }, // 43. Nihal: I'm getting a burger.
            { n: '', j: '🎓❓' }, // 44. Jeremiah: Okay whatever. What are you doing after summer...
            { j: '', v: '😔' }, // 45. Vivaan: (sighs) No not really.
            { v: '', n: '🤷' }, // 46. Nihal: Same honestly.
            { n: '', v: '🤖❓' }, // 47. Vivaan: ...Should I just ask?
            { v: '', j: '🛑' }, // 48. Jeremiah: No.
            { j: '', pose: 'type' }, // 49. Vivaan: (already typing)
            { j: '🤦' }, // 50. Jeremiah: Dude—
            { j: '', pose: 'hold', v: '📜', ai: "Comprehensive Life Plan Generated: Phase 1: Post-Summer Alignment (Months 1-3). Objective: Skill aggregation and network foundation. Phase 2..." }, // 51. Vivaan: Okay. Okay so. It gave me a full plan.
            { v: '', n: '📏❓' }, // 52. Nihal: How full.
            { n: '', pose: 'scroll', ai: "Scrolling roadmap... [Skipping 11 phases] ...Phase 12: Mid-Life Consolidation. Ends at Year 2050: Age 47." }, // 53. Vivaan: (scrolling) Uh… it goes until I'm 47.
            { pose: 'hold' }, // 54. (silence)
            { j: '👴❓' }, // 55. Jeremiah: What happens at 47?
            { j: '', v: '🪦', ai: "Milestone Reached - Age 47: Primary life objectives must now radically shift from wealth accumulation and network expansion toward existential consolidation. Begin preparing for legacy." }, // 56. Vivaan: (reads quietly) ...It says I should "begin preparing for legacy."
            { v: '' }, // 57. (nobody says anything)
            { pose: 'down' }, // 58. (Vivaan slowly closes the phone)
            { }, // 59. (they all just sit there)
            { n: '🍔🥺' }, // 60. Nihal: (quietly) I really want that burger.
            { n: '', j: '😔' }, // 61. Jeremiah: (quietly) Yeah.
            { j: '', dark: true } // 62. (blackout)
        ];

        let currentState = { v: '', j: '', n: '', pose: 'down', hj: 'center', hn: 'center', dark: false };
        let stepIndex = 0;
        let isTypingAI = false;

        const chatContainer = document.getElementById('chat-container');
        const hintUI = document.getElementById('hint-ui');

        function updateBubble(charPrefix, content) {
            const container = document.getElementById('bubble-' + charPrefix);
            const span = document.getElementById('emoji-' + charPrefix);
            if (content) {
                span.innerText = content;
                container.style.opacity = '1';
                container.style.transform = 'scale(1)';
            } else {
                container.style.opacity = '0';
                container.style.transform = 'scale(0)';
            }
        }

        function renderScene() {
            updateBubble('v', currentState.v);
            updateBubble('j', currentState.j);
            updateBubble('n', currentState.n);

            const arm = document.getElementById('arm-v');
            const phone = document.getElementById('phone-v');
            
            arm.classList.remove('anim-type', 'anim-scroll');
            if (currentState.pose === 'down') { arm.style.transform = 'rotate(0deg)'; phone.style.opacity = '0'; }
            else if (currentState.pose === 'hold') { arm.style.transform = 'rotate(-60deg)'; phone.style.opacity = '1'; }
            else if (currentState.pose === 'type') { arm.style.transform = 'rotate(-60deg)'; arm.classList.add('anim-type'); phone.style.opacity = '1'; }
            else if (currentState.pose === 'scroll') { arm.style.transform = 'rotate(-60deg)'; arm.classList.add('anim-scroll'); phone.style.opacity = '1'; }

            const eyesJ = document.getElementById('eyes-j');
            if (currentState.hj === 'left') eyesJ.style.transform = 'translateX(-10px)';
            else if (currentState.hj === 'right') eyesJ.style.transform = 'translateX(10px)';
            else eyesJ.style.transform = 'translateX(0)';

            const eyesN = document.getElementById('eyes-n');
            if (currentState.hn === 'left') eyesN.style.transform = 'translateX(-10px)';
            else if (currentState.hn === 'right') eyesN.style.transform = 'translateX(10px)';
            else eyesN.style.transform = 'translateX(0)';

            document.getElementById('blackout-screen').style.opacity = currentState.dark ? '1' : '0';
        }

        function typeAIText(text) {
            isTypingAI = true;
            const block = document.createElement('div');
            block.className = 'px-4 py-6 flex gap-4 text-gray-200 text-[15px] border-b border-white/5';
            const iconWrap = document.createElement('div');
            iconWrap.className = 'w-7 h-7 rounded-full bg-[#10a37f] flex items-center justify-center flex-shrink-0';
            iconWrap.innerHTML = '<svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3 4-3 9-3 9 1.34 9 3Z"/><path d="M12 15v6" stroke="currentColor" stroke-width="2"/><path d="M9 21h6" stroke="currentColor" stroke-width="2"/></svg>';
            const textWrap = document.createElement('div');
            textWrap.className = 'leading-relaxed tracking-wide font-light flex-1';
            
            block.appendChild(iconWrap);
            block.appendChild(textWrap);
            chatContainer.appendChild(block);

            let charIndex = 0;
            const typeInterval = setInterval(() => {
                textWrap.textContent += text.charAt(charIndex);
                chatContainer.scrollTop = chatContainer.scrollHeight;
                charIndex++;
                if (charIndex >= text.length) {
                    clearInterval(typeInterval);
                    isTypingAI = false;
                }
            }, 15); // Faster typing speed for longer texts
        }

        function advanceScript() {
            if (isTypingAI) return;
            if (stepIndex >= scriptData.length) return;
            hintUI.style.display = 'none';

            const step = scriptData[stepIndex];
            if (step.v !== undefined) currentState.v = step.v;
            if (step.j !== undefined) currentState.j = step.j;
            if (step.n !== undefined) currentState.n = step.n;
            if (step.pose !== undefined) currentState.pose = step.pose;
            if (step.hj !== undefined) currentState.hj = step.hj;
            if (step.hn !== undefined) currentState.hn = step.hn;
            if (step.dark !== undefined) currentState.dark = step.dark;

            renderScene();
            if (step.ai) typeAIText(step.ai);
            stepIndex++;
        }

        // Server-Sent Events (SSE) for Remote Control
        const evtSource = new EventSource("/events");
        evtSource.onmessage = function(event) {
            if(event.data === 'next') advanceScript();
        };

        // User Controls
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') { e.preventDefault(); advanceScript(); }
            if (e.key === 'c' || e.key === 'C') { toggleQRCode(); }
        });
        window.addEventListener('click', (e) => {
            if(!document.getElementById('qr-overlay').classList.contains('hidden')) return;
            advanceScript();
        });

        // QR Code Logic
        function toggleQRCode() {
            const overlay = document.getElementById('qr-overlay');
            if(overlay.classList.contains('hidden')) {
                let remoteUrl = window.location.origin + '/remote';
                // Automatically fix localhost to use network IP for the phone
                if(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                    remoteUrl = 'http://__NETWORK_IP__:__PORT__/remote';
                }
                
                document.getElementById('qr-url').innerText = remoteUrl;
                document.getElementById('qr-image').src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(remoteUrl);
                overlay.classList.remove('hidden');
                overlay.classList.add('flex');
            } else {
                overlay.classList.add('hidden');
                overlay.classList.remove('flex');
            }
        }

        renderScene();
    </script>
</body>
</html>
`;

// -----------------------------------------------------------------------------
// REMOTE CONTROL HTML (Served to Mobile Device)
// -----------------------------------------------------------------------------
const REMOTE_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Remote Control</title>
    <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; background: #1e1e1e; font-family: sans-serif; overflow: hidden; touch-action: manipulation; }
        .btn {
            width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
            background: #2563eb; color: white; font-size: 3rem; font-weight: bold; border: none;
            transition: background 0.1s; user-select: none; flex-direction: column; cursor: pointer;
        }
        .btn:active { background: #1d4ed8; }
        .subtext { font-size: 1.2rem; opacity: 0.7; margin-top: 10px; font-weight: normal; }
        .flash { background: #10b981 !important; transition: background 0s !important; }
    </style>
</head>
<body>
    <button class="btn" id="nextBtn" ontouchstart="triggerNext(event)" onmousedown="triggerNext(event)">
        NEXT
        <span class="subtext">TAP ANYWHERE</span>
    </button>
    <script>
        function triggerNext(e) {
            e.preventDefault(); // Prevent double firing
            fetch('/next', { method: 'POST' });
            
            // Visual feedback
            const btn = document.getElementById('nextBtn');
            btn.classList.add('flash');
            setTimeout(() => btn.classList.remove('flash'), 100);
            
            // Haptic feedback if supported
            if(navigator.vibrate) navigator.vibrate(50);
        }
    </script>
</body>
</html>
`;


// -----------------------------------------------------------------------------
// SERVER SETUP
// -----------------------------------------------------------------------------
let clients = [];

const server = http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/') {
        // Serve Main Display. Replace variables so localhost QR works seamlessly.
        res.writeHead(200, { 'Content-Type': 'text/html' });
        let html = DISPLAY_HTML
            .replace('__NETWORK_IP__', getNetworkIP())
            .replace('__PORT__', PORT);
        res.end(html);

    } else if (req.method === 'GET' && req.url === '/remote') {
        // Serve Mobile Remote Interface
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(REMOTE_HTML);

    } else if (req.method === 'GET' && req.url === '/events') {
        // Server-Sent Events endpoint
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
        });
        clients.push(res);
        req.on('close', () => {
            clients = clients.filter(client => client !== res);
        });

    } else if (req.method === 'POST' && req.url === '/next') {
        // Endpoint hit by the Mobile Remote. Broadcast to all displays.
        clients.forEach(client => client.write('data: next\n\n'));
        res.writeHead(200);
        res.end('OK');

    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`\n=================================================`);
    console.log(`🎬 ANIMATION SERVER RUNNING!`);
    console.log(`=================================================\n`);
    console.log(`💻 Open on this computer: http://localhost:${PORT}`);
    
    const netIP = getNetworkIP();
    if (netIP !== '127.0.0.1') {
        console.log(`📱 Or open on network:    http://${netIP}:${PORT}`);
    }
    
    console.log(`\nPress 'C' in the browser to show the remote pairing QR Code.`);
    console.log(`(Press Ctrl+C in terminal to stop server)`);
});