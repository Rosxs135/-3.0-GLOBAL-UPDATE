/* Шахова арена 3.1 ONLINE
   Тестирование в домашней Wi-Fi сети.
*/

(() => {
"use strict";

const HOST = "192.168.0.100:3000";
const BASE = "http://" + HOST;
const SOCKET = "ws://" + HOST + "/play";

let token = "";
let username = "";
let ws = null;
let color = "w";
let fen = "";
let selected = null;
let roomCode = "";

const style = document.createElement("style");

style.textContent = `
#arena31-launch {
    position: fixed;
    right: 10px;
    bottom: 14px;
    z-index: 99998;
    background: #a34cf8;
    color: white;
    border: 2px solid #eacbff;
    border-radius: 16px;
    padding: 13px;
    font: bold 16px sans-serif;
    box-shadow: 0 4px 20px #0008;
}

#arena31 {
    position: fixed;
    inset: 0;
    background: #0d0920ee;
    z-index: 99999;
    display: none;
    overflow: auto;
    color: white;
    font: 16px Arial;
    padding: 20px;
    box-sizing: border-box;
}

#arena31 .box {
    max-width: 520px;
    margin: 20px auto;
    background: #251741;
    padding: 22px;
    border: 1px solid #9d6ef8;
    border-radius: 20px;
}

#arena31 button {
    background: #854be5;
    color: white;
    border: 0;
    border-radius: 10px;
    padding: 11px;
    margin: 5px;
    font-weight: bold;
}

#arena31 input {
    display: block;
    width: 90%;
    padding: 12px;
    margin: 10px 0;
    background: #fff;
    color: #111;
    border-radius: 9px;
    border: 0;
}

#arena31-board {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    aspect-ratio: 1;
    margin: 15px auto;
    max-width: 460px;
}

#arena31-board button {
    margin: 0;
    border-radius: 0;
    padding: 0;
    font-size: clamp(20px, 7vw, 38px);
    background: #eee;
    color: #17112c;
    aspect-ratio: 1;
}

#arena31-board button.dark {
    background: #a879db;
}

#arena31-board button.sel {
    outline: 3px solid #ffcb31;
    z-index: 1;
}

#arena31-status {
    white-space: pre-wrap;
    min-height: 40px;
    color: #e9d5ff;
}
`;

document.head.appendChild(style);

const launch = document.createElement("button");
launch.id = "arena31-launch";
launch.textContent = "🌐 ONLINE 3.1";
document.body.appendChild(launch);

const modal = document.createElement("div");
modal.id = "arena31";

modal.innerHTML = `
<div class="box">

<button id="a31-close">✕ Назад в игру</button>

<h2>♟️ Шахова арена 3.1 ONLINE</h2>

<p>Сервер: ${HOST} (домашний Wi-Fi)</p>

<div id="arena31-status">Не подключено</div>

<div id="a31-login">

<input
    id="a31-name"
    placeholder="Логин (латиница)"
    autocomplete="username"
>

<input
    id="a31-pass"
    type="password"
    placeholder="Пароль от 10 символов"
    autocomplete="current-password"
>

<button id="a31-reg">Регистрация</button>
<button id="a31-sign">Войти</button>

</div>

<div id="a31-online" hidden>

<p id="a31-user"></p>

<button id="a31-create">Создать комнату</button>

<input
    id="a31-code"
    maxlength="6"
    placeholder="6 цифр комнаты"
    inputmode="numeric"
>

<button id="a31-join">Присоединиться</button>

<button id="a31-top">🏆 ТОП</button>

<pre id="a31-ranking"></pre>

<h3 id="a31-room"></h3>

<div id="arena31-board"></div>

</div>

</div>
`;

document.body.appendChild(modal);

const $ = id => document.getElementById(id);

function status(text) {
    $("arena31-status").textContent = text;
}

launch.onclick = () => {
    modal.style.display = "block";
};

$("a31-close").onclick = () => {
    modal.style.display = "none";
};

async function api(route, data) {
    const response = await fetch(BASE + route, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Ошибка сервера");
    }

    return result;
}

async function account(register) {
    try {
        const name = $("a31-name").value.trim();
        const password = $("a31-pass").value;

        if (!name || !password) {
            status("❌ Введи логин и пароль");
            return;
        }

        if (register) {
            await api("/register", {
                username: name,
                password: password
            });

            status("✅ Аккаунт создан! Теперь нажми «Войти».");
        } else {
            const result = await api("/login", {
                username: name,
                password: password
            });

            token = result.token;
            username = result.username;

            $("a31-login").hidden = true;
            $("a31-online").hidden = false;

            $("a31-user").textContent = "👤 " + username;

            status("✅ Вход выполнен. Подключаемся...");

            connect();
        }

    } catch (error) {
        status("❌ " + error.message);
    }
}

$("a31-reg").onclick = () => account(true);
$("a31-sign").onclick = () => account(false);

function connect() {
    if (ws) {
        ws.close();
    }

    ws = new WebSocket(SOCKET);

    ws.onopen = () => {
        ws.send(JSON.stringify({
            type: "auth",
            token: token
        }));

        status("Соединение с сервером установлено");
    };

    ws.onerror = () => {
        status("❌ Не удалось подключиться к серверу");
    };

    ws.onclose = () => {
        status("Соединение закрыто");
    };

    ws.onmessage = event => {
        let message;

        try {
            message = JSON.parse(event.data);
        } catch {
            return;
        }

        if (message.type === "error") {
            status("❌ " + message.message);
            return;
        }

        if (message.type === "authenticated") {
            status("✅ Онлайн готов!");
            return;
        }

        if (message.type === "state") {
            roomCode = message.code;
            fen = message.fen;

            const player = message.players.find(
                p => p.name === username
            );

            if (player) {
                color = player.color;
            }

            $("a31-room").textContent =
                "Комната " + roomCode +
                " | " + message.players.length + "/2";

            status(
                "Ход: " +
                (message.turn === "w" ? "белых" : "чёрных") +
                " | " + message.status
            );

            draw();
        }

        if (message.type === "finished") {
            status(
                "🏁 Партия окончена. Победитель: " +
                (message.winner || "ничья")
            );
        }

        if (message.type === "room_closed") {
            roomCode = "";
            fen = "";
            selected = null;

            $("a31-room").textContent = "";
            $("arena31-board").replaceChildren();

            status("Комната закрыта");
        }
    };
}

function send(data) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        status("❌ Нет соединения с сервером");
        return;
    }

    ws.send(JSON.stringify(data));
}

$("a31-create").onclick = () => {
    send({ type: "create" });
};

$("a31-join").onclick = () => {
    const code = $("a31-code").value.trim();

    if (!/^[0-9]{6}$/.test(code)) {
        status("❌ Введи шестизначный код комнаты");
        return;
    }

    send({
        type: "join",
        code: code
    });
};

$("a31-top").onclick = async () => {
    try {
        const response = await fetch(BASE + "/top");

        if (!response.ok) {
            throw new Error("Ошибка получения рейтинга");
        }

        const players = await response.json();

        $("a31-ranking").textContent =
            players.map((player, index) =>
                `${index + 1}. ${player.username} — ${player.elo} Elo`
            ).join("\n") || "Пока пусто";

    } catch (error) {
        status("❌ Ошибка рейтинга: " + error.message);
    }
};

const glyph = {
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟",
    K: "♔",
    Q: "♕",
    R: "♖",
    B: "♗",
    N: "♘",
    P: "♙"
};

function draw() {
    const board = $("arena31-board");
    board.replaceChildren();

    if (!fen) {
        return;
    }

    const rows = fen.split(" ")[0].split("/");
    const cells = [];

    for (const row of rows) {
        const expanded = [];

        for (const character of row) {
            if (/[1-8]/.test(character)) {
                for (let i = 0; i < Number(character); i++) {
                    expanded.push("");
                }
            } else {
                expanded.push(character);
            }
        }

        cells.push(expanded);
    }

    for (let visualRow = 0; visualRow < 8; visualRow++) {
        for (let visualCol = 0; visualCol < 8; visualCol++) {

            const row = color === "w"
                ? visualRow
                : 7 - visualRow;

            const col = color === "w"
                ? visualCol
                : 7 - visualCol;

            const square =
                "abcdefgh"[col] + (8 - row);

            const button = document.createElement("button");

            button.textContent =
                glyph[cells[row][col]] || "";

            button.className =
                ((row + col) % 2 ? "dark " : "") +
                (selected === square ? "sel" : "");

            button.onclick = () => {
                if (!selected) {
                    selected = square;
                    draw();
                    return;
                }

                const from = selected;
                selected = null;

                if (from !== square) {
                    send({
                        type: "move",
                        from: from,
                        to: square,
                        promotion: "q"
                    });
                }

                draw();
            };

            board.appendChild(button);
        }
    }
}

})();
