const screen = document.getElementById("screen");

const canvas = document.createElement("canvas");
canvas.width = 128;
canvas.height = 128;

const ctx = canvas.getContext("2d");

const rosa = "#FF5CB8";

let estado = "feliz";
let piscando = false;
let temporizador;

function circulo(x, y, raio) {
    ctx.beginPath();
    ctx.arc(x, y, raio, 0, Math.PI * 2);
    ctx.fill();
}

function orelhas() {
    ctx.strokeStyle = rosa;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(17, 35);
    ctx.quadraticCurveTo(17, 6, 23, 11);
    ctx.lineTo(40, 28);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(111, 35);
    ctx.quadraticCurveTo(111, 6, 105, 11);
    ctx.lineTo(88, 28);
    ctx.stroke();
}

function olhoFeliz(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 14, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
}

function olhoDormindo(x, y) {
    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.quadraticCurveTo(x, y + 12, x + 12, y);
    ctx.stroke();
}

function sorriso() {
    ctx.beginPath();
    ctx.moveTo(58, 86);
    ctx.quadraticCurveTo(64, 96, 70, 86);
    ctx.stroke();
}

function coracao(x, y) {
    ctx.beginPath();
    ctx.moveTo(x, y + 13);

    ctx.bezierCurveTo(
        x - 26, y - 5,
        x - 8, y - 22,
        x, y - 8
    );

    ctx.bezierCurveTo(
        x + 8, y - 22,
        x + 26, y - 5,
        x, y + 13
    );

    ctx.fill();
}

function desenhar() {

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = rosa;
    ctx.strokeStyle = rosa;
    ctx.lineWidth = 3;

    orelhas();

    const expressao =
        estado === "feliz" && window.PinkRotina?.dormindo()
            ? "dormindo"
            : estado;

    switch (expressao) {

        case "dormindo":
            olhoDormindo(40, 58);
            olhoDormindo(88, 58);
            circulo(64, 88, 3);
            break;

        case "brincando":
            olhoFeliz(40, 62);
            olhoFeliz(88, 62);
            circulo(64, 88, 7);
            break;

        case "alimentando":
            olhoFeliz(40, 62);
            olhoFeliz(88, 62);
            circulo(64, 88, 5);
            break;

        case "carinho":
            coracao(40, 58);
            coracao(88, 58);
            sorriso();
            break;

        default:

            if (piscando) {
                olhoDormindo(40, 58);
                olhoDormindo(88, 58);
            } else {
                circulo(40, 58, 14);
                circulo(88, 58, 14);
            }

            sorriso();
    }

    window.PinkRotina?.desenharAcessorio(ctx, expressao);

    screen.src = canvas.toDataURL("image/png");
}

function mudarEstado(novoEstado) {

    clearTimeout(temporizador);

    estado = novoEstado;

    desenhar();

    if (novoEstado !== "dormindo" && novoEstado !== "feliz") {

        temporizador = setTimeout(() => {

            estado = "feliz";
            desenhar();

        }, 3500);
    }
}

document.querySelectorAll("[data-action]").forEach(botao => {

    botao.addEventListener("click", () => {

        switch (botao.dataset.action) {

            case "feed":
                mudarEstado("alimentando");
                break;

            case "play":
                mudarEstado("brincando");
                break;

            case "sleep":

                if (window.PinkRotina) {

                    clearTimeout(temporizador);
                    estado = "feliz";

                    window.PinkRotina.alternarSono();

                } else {

                    mudarEstado(
                        estado === "dormindo"
                            ? "feliz"
                            : "dormindo"
                    );
                }

                break;

            case "affection":
                mudarEstado("carinho");
                break;
        }

        document.getElementById("sleepText").textContent =
            window.PinkRotina?.dormindo() || estado === "dormindo"
                ? "Acordar"
                : "Dormir";
    });
});

setInterval(() => {

    if (
        estado !== "feliz" ||
        window.PinkRotina?.dormindo()
    ) return;

    piscando = true;
    desenhar();

    setTimeout(() => {

        piscando = false;
        desenhar();

    }, 180);

}, 3000);

desenhar();

// ==========================================
// TRANSIÇÃO PIXELADA
// ==========================================

const moldura = document.querySelector(".display-case");

const pixels = document.createElement("canvas");

pixels.className = "pixel-transition";

moldura.appendChild(pixels);

const pctx = pixels.getContext("2d");

let particulas = [];

const cores = [
    "#FF5CB8",
    "#F45B96",
    "#FF8FBA",
    "#FFC0D9",
    "#FFD6E7",
    "#C83F78",
    "#FFF9FC",
    "#FFFFFF"
];

function criarTransicaoPixels() {

    const margem = 28;
    const tamanhoBase = 7;

    const largura = moldura.offsetWidth;
    const altura = moldura.offsetHeight;

    pixels.width = largura + margem * 2;
    pixels.height = altura + margem * 2;

    particulas = [];

    for (let y = 0; y < pixels.height; y += tamanhoBase) {

        for (let x = 0; x < pixels.width; x += tamanhoBase) {

            const distancia = Math.max(
                margem - x,
                x - (largura + margem),
                margem - y,
                y - (altura + margem)
            );

            if (distancia < -22 || distancia > 22) continue;

            const chance =
                distancia > 16 ? 0.08 :
                distancia > 10 ? 0.25 :
                distancia > 0  ? 0.65 :
                distancia > -8 ? 0.90 :
                distancia > -15 ? 0.45 :
                0.15;

            if (Math.random() > chance) continue;

            const tamanhos = Math.abs(distancia) > 10
                ? [3, 4, 5, 6, 7]
                : [4, 6, 7, 9, 10, 12];

            const tamanho =
                tamanhos[Math.floor(Math.random() * tamanhos.length)];

            const amplitude = 1 + Math.random() * 4;

            if (
                x - amplitude < 2 ||
                y - amplitude < 2 ||
                x + tamanho + amplitude > pixels.width - 2 ||
                y + tamanho + amplitude > pixels.height - 2
            ) continue;

            particulas.push({

                x,
                y,
                tamanho,
                amplitude,

                cor: cores[
                    Math.floor(Math.random() * cores.length)
                ],

                fase: Math.random() * Math.PI * 2,

                velocidade: 0.15 + Math.random() * 0.30
            });
        }
    }

    desenharPixels(0);
}

function desenharPixels(tempo) {

    pctx.clearRect(0, 0, pixels.width, pixels.height);

    const t = tempo / 1000;

    particulas.forEach(pixel => {

        const movimentoX = Math.sin(
            t * pixel.velocidade + pixel.fase
        ) * pixel.amplitude;

        const movimentoY = Math.cos(
            t * pixel.velocidade + pixel.fase
        ) * pixel.amplitude;

        pctx.fillStyle = pixel.cor;

        pctx.fillRect(
            Math.round(pixel.x + movimentoX),
            Math.round(pixel.y + movimentoY),
            pixel.tamanho,
            pixel.tamanho
        );
    });
}

function animarPixels(tempo) {

    desenharPixels(tempo);

    requestAnimationFrame(animarPixels);
}

criarTransicaoPixels();

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    requestAnimationFrame(animarPixels);
}

window.addEventListener("resize", criarTransicaoPixels);