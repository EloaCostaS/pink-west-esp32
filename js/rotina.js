(function () {

    "use strict";

    const MODOS = {
        normal: "Normal",
        academia: "Academia",
        sono: "Dormir",
        trabalho: "Trabalho",
        namoro: "Namoro"
    };

    const DIAS = [
        "Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"
    ];

    const STORAGE = "pink-west-rotina-v1";

    const temModo = modo =>
        Object.prototype.hasOwnProperty.call(MODOS, modo);

    const horaValida = hora =>
        typeof hora === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);

    const minutos = hora =>
        Number(hora.slice(0, 2)) * 60 +
        Number(hora.slice(3, 5));

    let dados = {
        manual: null,
        agenda: []
    };

    try {

        const salvos = JSON.parse(
            localStorage.getItem(STORAGE) || "{}"
        );

        dados.manual = temModo(salvos.manual)
            ? salvos.manual
            : null;

        dados.agenda = Array.isArray(salvos.agenda)
            ? salvos.agenda.filter(regra =>
                regra &&
                typeof regra.id === "string" &&
                temModo(regra.modo) &&
                Array.isArray(regra.dias) &&
                horaValida(regra.inicio) &&
                horaValida(regra.fim) &&
                regra.inicio !== regra.fim
            )
            : [];

    } catch (erro) {
        console.warn("Não foi possível ler a rotina salva.");
    }

    function salvar() {

        try {
            localStorage.setItem(
                STORAGE,
                JSON.stringify(dados)
            );
        } catch (erro) {
            console.warn("Não foi possível salvar a rotina.");
        }
    }

    // ==========================================
    // HORÁRIOS E PRIORIDADES
    // ==========================================

    function horarioAtivo(regra, agora) {

        if (regra.ativo === false) return false;

        const hoje = agora.getDay();
        const ontem = (hoje + 6) % 7;

        const minutoAtual =
            agora.getHours() * 60 +
            agora.getMinutes();

        const inicio = minutos(regra.inicio);
        const fim = minutos(regra.fim);

        if (inicio < fim) {

            return (
                regra.dias.includes(hoje) &&
                minutoAtual >= inicio &&
                minutoAtual < fim
            );
        }

        // Horários que atravessam a meia-noite.

        return (
            regra.dias.includes(hoje) &&
            minutoAtual >= inicio
        ) || (
            regra.dias.includes(ontem) &&
            minutoAtual < fim
        );
    }

    function decidir() {

        // O modo manual sempre tem prioridade.

        if (temModo(dados.manual)) {

            return {
                modo: dados.manual,
                fonte: "manual"
            };
        }

        const agora = new Date();

        const regra = [...dados.agenda]
            .reverse()
            .find(item => horarioAtivo(item, agora));

        if (regra) {

            return {
                modo: regra.modo,
                fonte: "agenda",
                id: regra.id
            };
        }

        return {
            modo: "normal",
            fonte: "automatico"
        };
    }

    let selecionado = decidir();

    // ==========================================
    // INTERFACE
    // ==========================================

    const controles = document.querySelector(".controls");

    if (!controles) return;

    const panel = document.createElement("section");

    panel.className = "routine-panel";

    panel.innerHTML = `
        <div class="routine-heading">
            <h2>Rotina</h2>

            <span
                id="routine-status"
                class="routine-status"
                aria-live="polite"
            ></span>
        </div>

        <div class="routine-manual">

            <button type="button" data-routine="auto">
                Automático
            </button>

            <button type="button" data-routine="normal">
                Normal
            </button>

            <button type="button" data-routine="academia">
                Academia
            </button>

            <button type="button" data-routine="sono">
                Dormir
            </button>

            <button type="button" data-routine="trabalho">
                Trabalho
            </button>

            <button type="button" data-routine="namoro">
                Namoro ♡
            </button>

        </div>

        <details class="routine-details">

            <summary>
                Programar horários

                <span
                    id="routine-count"
                    class="routine-count"
                ></span>
            </summary>

            <form
                id="routine-form"
                class="routine-form"
            >

                <label for="routine-mode">Atividade</label>

                <select id="routine-mode">
                    <option value="academia">Academia</option>
                    <option value="sono">Dormir</option>
                    <option value="trabalho">Trabalho</option>
                    <option value="namoro">Namoro</option>
                    <option value="normal">Normal</option>
                </select>

                <div class="routine-times">

                    <label>
                        De

                        <input
                            id="routine-start"
                            type="time"
                            value="18:00"
                            required
                        >
                    </label>

                    <label>
                        Até

                        <input
                            id="routine-end"
                            type="time"
                            value="19:00"
                            required
                        >
                    </label>

                </div>

                <fieldset class="routine-days">

                    <legend>
                        Repetir toda semana
                    </legend>

                    ${DIAS.map((dia, i) => `
                        <label class="routine-day">

                            <input
                                type="checkbox"
                                name="routine-day"
                                value="${i}"
                                checked
                            >

                            <span>${dia}</span>

                        </label>
                    `).join("")}

                </fieldset>

                <div class="routine-form-buttons">

                    <button
                        class="routine-add"
                        id="routine-save"
                        type="submit"
                    >
                        Adicionar horário
                    </button>

                    <button
                        class="routine-cancel"
                        id="routine-cancel"
                        type="button"
                        hidden
                    >
                        Cancelar
                    </button>

                </div>

                <p
                    id="routine-error"
                    class="routine-error"
                    role="status"
                ></p>

            </form>

            <ul
                id="routine-list"
                class="routine-list"
            ></ul>

        </details>
    `;

    controles.insertAdjacentElement("afterend", panel);

    const $ = id => panel.querySelector("#" + id);

    const form = $("routine-form");

    const diasInputs = [
        ...panel.querySelectorAll('input[name="routine-day"]')
    ];

    let editando = null;
    let ultimoStatus = "";

    function atualizar() {

        selecionado = decidir();

        const texto =
            selecionado.fonte === "manual"

            ? MODOS[selecionado.modo] + " · Manual"

            : selecionado.fonte === "agenda"

            ? MODOS[selecionado.modo] + " · Programado"

            : "Normal · Automático";

        if (texto !== ultimoStatus) {
            $("routine-status").textContent = texto;
            ultimoStatus = texto;
        }

        panel.querySelectorAll("[data-routine]").forEach(btn => {

            const ativo = dados.manual === null

                ? btn.dataset.routine === "auto"

                : btn.dataset.routine === dados.manual;

            btn.classList.toggle("selected", ativo);

            btn.setAttribute(
                "aria-pressed",
                String(ativo)
            );
        });

        const sleepText = document.getElementById("sleepText");

        if (sleepText) {

            sleepText.textContent =
                selecionado.modo === "sono"
                    ? "Acordar"
                    : "Dormir";
        }

        if (typeof window.desenhar === "function") {
            window.desenhar();
        }
    }

    function escolher(modo) {

        if (modo !== null && !temModo(modo)) return;

        dados.manual = modo;

        salvar();
        atualizar();
    }

    panel.querySelectorAll("[data-routine]").forEach(btn => {

        btn.addEventListener("click", () => {

            escolher(
                btn.dataset.routine === "auto"

                    ? null

                    : btn.dataset.routine
            );
        });
    });

    function resetarFormulario() {

        editando = null;

        form.reset();

        $("routine-save").textContent = "Adicionar horário";

        $("routine-cancel").hidden = true;

        $("routine-error").textContent = "";
    }

    $("routine-cancel").addEventListener(
        "click",
        resetarFormulario
    );

    // ==========================================
    // LISTA DE PROGRAMAÇÕES
    // ==========================================

    function renderAgenda() {

        const lista = $("routine-list");

        lista.replaceChildren();

        $("routine-count").textContent =
            dados.agenda.length
                ? String(dados.agenda.length)
                : "";

        if (!dados.agenda.length) {

            const li = document.createElement("li");

            li.className = "routine-empty";

            li.textContent = "Nenhum horário programado.";

            lista.append(li);

            return;
        }

        dados.agenda.forEach(regra => {

            const li = document.createElement("li");

            li.className =
                "routine-item" +
                (regra.ativo === false ? " paused" : "");

            const info = document.createElement("div");

            info.className = "routine-item-info";

            const titulo = document.createElement("strong");
            titulo.textContent = MODOS[regra.modo];

            const horas = document.createElement("span");

            horas.textContent =
                regra.inicio + "–" + regra.fim +

                (minutos(regra.inicio) > minutos(regra.fim)
                    ? " (+1 dia)"
                    : "");

            const dias = document.createElement("small");

            dias.textContent =
                regra.dias.length === 7

                    ? "Todos os dias"

                    : regra.dias
                        .slice()
                        .sort((a, b) => a - b)
                        .map(d => DIAS[d])
                        .join(" · ");

            info.append(titulo, horas, dias);

            const actions = document.createElement("div");

            actions.className = "routine-item-actions";

            const editar = document.createElement("button");

            editar.type = "button";
            editar.textContent = "Editar";

            editar.addEventListener("click", () => {

                editando = regra.id;

                $("routine-mode").value = regra.modo;
                $("routine-start").value = regra.inicio;
                $("routine-end").value = regra.fim;

                diasInputs.forEach(i => {

                    i.checked =
                        regra.dias.includes(Number(i.value));
                });

                $("routine-save").textContent = "Salvar horário";

                $("routine-cancel").hidden = false;

                $("routine-error").textContent = "";

                $("routine-mode").focus();
            });

            const pausar = document.createElement("button");

            pausar.type = "button";

            pausar.textContent =
                regra.ativo === false
                    ? "Ativar"
                    : "Pausar";

            pausar.addEventListener("click", () => {

                regra.ativo = regra.ativo === false;

                salvar();
                renderAgenda();
                atualizar();
            });

            const excluir = document.createElement("button");

            excluir.type = "button";
            excluir.textContent = "×";
            excluir.className = "routine-remove";

            excluir.setAttribute(
                "aria-label",
                "Remover horário de " + MODOS[regra.modo]
            );

            excluir.addEventListener("click", () => {

                dados.agenda = dados.agenda.filter(
                    r => r.id !== regra.id
                );

                if (editando === regra.id) {
                    resetarFormulario();
                }

                salvar();
                renderAgenda();
                atualizar();
            });

            actions.append(editar, pausar, excluir);

            li.append(info, actions);

            lista.append(li);
        });
    }

    form.addEventListener("submit", event => {

        event.preventDefault();

        const modo = $("routine-mode").value;
        const inicio = $("routine-start").value;
        const fim = $("routine-end").value;

        const dias = diasInputs
            .filter(i => i.checked)
            .map(i => Number(i.value));

        if (
            !temModo(modo) ||
            !horaValida(inicio) ||
            !horaValida(fim)
        ) {

            $("routine-error").textContent =
                "Selecione a atividade e horários válidos.";

            return;
        }

        if (inicio === fim) {

            $("routine-error").textContent =
                "O início e o fim precisam ser diferentes.";

            return;
        }

        if (!dias.length) {

            $("routine-error").textContent =
                "Escolha pelo menos um dia.";

            return;
        }

        const anterior =
            dados.agenda.find(r => r.id === editando);

        const id = anterior?.id ||

            (window.crypto?.randomUUID?.() ||

                Date.now() + "-" +
                Math.random().toString(36).slice(2));

        const regra = {

            id,
            modo,
            inicio,
            fim,
            dias,

            ativo: anterior
                ? anterior.ativo !== false
                : true
        };

        if (anterior) {

            dados.agenda = dados.agenda.map(
                r => r.id === id ? regra : r
            );

        } else {

            dados.agenda.push(regra);
        }

        salvar();
        resetarFormulario();
        renderAgenda();
        atualizar();
    });

    // ==========================================
    // ACESSÓRIOS DO PINK WEST
    // ==========================================

    function desenharAcessorio(ctx, expressao) {

        const modo = selecionado.modo;

        if (modo === "normal") return;

        const pulso = Math.floor(Date.now() / 600) % 2;

        const rosa = "#FF5CB8";
        const claro = "#FFD6E7";

        ctx.save();

        ctx.fillStyle = rosa;
        ctx.strokeStyle = rosa;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        function quadrado(x, y, w, h, cor = rosa) {

            ctx.fillStyle = cor;

            ctx.fillRect(x, y, w, h);
        }

        function linha(pontos, cor = rosa) {

            ctx.strokeStyle = cor;

            ctx.beginPath();

            ctx.moveTo(
                pontos[0][0],
                pontos[0][1]
            );

            pontos.slice(1).forEach(([x, y]) => {
                ctx.lineTo(x, y);
            });

            ctx.stroke();
        }

        function coracao(x, y, s = 1, cor = rosa) {

            ctx.save();

            ctx.translate(x, y);
            ctx.scale(s, s);

            ctx.fillStyle = cor;

            ctx.beginPath();

            ctx.moveTo(0, 4);

            ctx.bezierCurveTo(
                -8, -1,
                -5, -8,
                0, -4
            );

            ctx.bezierCurveTo(
                5, -8,
                8, -1,
                0, 4
            );

            ctx.fill();

            ctx.restore();
        }

        // ACADEMIA — HALTER

        if (modo === "academia") {

            const y = 104 - pulso * 3;

            quadrado(43, y, 42, 3, claro);

            quadrado(43, y - 5, 6, 13);
            quadrado(50, y - 3, 4, 9);

            quadrado(78, y - 3, 4, 9);
            quadrado(83, y - 5, 6, 13);
        }

        // DORMIR — ZZZ

        if (modo === "sono" && expressao === "dormindo") {

            const dy = pulso ? -2 : 0;

            linha([
                [55, 32 + dy],
                [60, 32 + dy],
                [55, 37 + dy],
                [60, 37 + dy]
            ]);

            linha([
                [65, 22 + dy],
                [72, 22 + dy],
                [65, 29 + dy],
                [72, 29 + dy]
            ], claro);

            if (pulso) {

                linha([
                    [79, 12],
                    [87, 12],
                    [79, 20],
                    [87, 20]
                ]);
            }
        }

        // TRABALHO — GRAVATA E MALETA

        if (modo === "trabalho") {

            ctx.fillStyle = rosa;

            ctx.beginPath();
            ctx.moveTo(52, 100);
            ctx.lineTo(62, 104);
            ctx.lineTo(52, 109);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(76, 100);
            ctx.lineTo(66, 104);
            ctx.lineTo(76, 109);
            ctx.closePath();
            ctx.fill();

            quadrado(62, 102, 4, 5, claro);

            ctx.strokeStyle = rosa;
            ctx.lineWidth = 2;

            ctx.strokeRect(94, 101, 19, 13);
            ctx.strokeRect(99, 97, 9, 4);

            linha([
                [94, 106],
                [113, 106]
            ], claro);

            quadrado(102, 106, 3, 3, claro);
        }

        // NAMORO — CORAÇÕES

        if (modo === "namoro") {

            coracao(64, 20 - pulso * 2, 1.35);

            coracao(13, 69, 0.8, claro);
            coracao(115, 69, 0.8, claro);

            coracao(26, 105 - pulso * 2, 0.95);

            coracao(102, 105 + pulso * 2, 1);

            coracao(64, 113, 0.8, claro);
        }

        ctx.restore();
    }

    window.PinkRotina = {

        modoAtual: () => selecionado.modo,

        dormindo: () => selecionado.modo === "sono",

        escolher,

        automatico: () => escolher(null),

        alternarSono: () => escolher(
            selecionado.modo === "sono"
                ? "normal"
                : "sono"
        ),

        desenharAcessorio
    };

    renderAgenda();

    atualizar();

    setInterval(atualizar, 650);

    document.addEventListener("visibilitychange", () => {

        if (!document.hidden) {
            atualizar();
        }
    });

})();