const iconPaths = {
  play: [[[8, 5], [19, 12], [8, 19], [8, 5]]],
  workflow: [[[6, 16], [12, 7], [18, 16]], [[6, 16], [18, 16]]],
  webhook: [[[5, 7], [11, 12], [18, 6]], [[11, 12], [16, 18]]],
  code: [[[8, 6], [3, 12], [8, 18]], [[16, 6], [21, 12], [16, 18]], [[14, 4], [10, 20]]],
  branch: [[[5, 12], [10, 12], [17, 5], [21, 5]], [[10, 12], [17, 19], [21, 19]]],
  slack: [[[9, 3], [9, 15]], [[15, 9], [15, 21]], [[3, 9], [15, 9]], [[9, 15], [21, 15]]],
  sheet: [[[5, 3], [15, 3], [19, 7], [19, 21], [5, 21], [5, 3]], [[14, 3], [14, 8], [19, 8]], [[8, 12], [16, 12]], [[8, 16], [16, 16]], [[12, 12], [12, 19]]],
  gmail: [[[3, 18], [3, 6], [12, 13], [21, 6], [21, 18]]],
  notion: [[[3, 4], [20, 4], [20, 21], [3, 21], [3, 4]], [[7, 17], [7, 8], [16, 17], [16, 8]]],
  clock: [[[12, 6], [12, 12], [16, 14]]],
  reset: [[[3, 5], [3, 11], [9, 11]]],
  help: [[[9, 8], [10, 6.6], [13.5, 6.6], [15, 8], [15, 10], [12, 12], [12, 13.5]]],
};

function drawIcon(element) {
  const name = element.dataset.icon;
  const canvas = document.createElement("canvas");
  canvas.width = 72;
  canvas.height = 72;
  element.replaceChildren(canvas);
  const ctx = canvas.getContext("2d");
  ctx.scale(3, 3);
  ctx.strokeStyle = getComputedStyle(element).color;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = name === "slack" ? 2.8 : 1.65;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const path of iconPaths[name]) {
    ctx.beginPath();
    ctx.moveTo(...path[0]);
    for (const point of path.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  const dots = {
    workflow: [[6, 16], [12, 7], [18, 16]],
    webhook: [[5, 7], [18, 6], [16, 18]],
    help: [[12, 17]],
  };
  for (const [x, y] of dots[name] ?? []) {
    ctx.beginPath();
    ctx.arc(x, y, name === "help" ? 1 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (["clock", "help", "reset"].includes(name)) {
    ctx.beginPath();
    ctx.arc(12, 12, name === "reset" ? 8 : 9, name === "reset" ? 3.38 : 0, Math.PI * 2.97);
    ctx.stroke();
  }
}

const flows = {
  leads: {
    title: "Calificación de leads",
    input: { nombre: "Sofía", empresa: "Estudio Sur", puntaje: 84 },
    condition: input => input.puntaje >= 70,
    nodes: [
      { name: "Nuevo lead", app: "Webhook", icon: "webhook", description: "Recibe los datos de un contacto enviado desde el formulario.", data: { evento: "formulario.enviado" } },
      { name: "Evaluar lead", app: "Función", icon: "code", color: "violet", description: "Lee el puntaje del contacto y prepara el registro para clasificarlo.", data: { campo: "puntaje" } },
      { name: "¿Calificado?", app: "Condición", icon: "branch", color: "amber", description: "Envía a ventas los contactos con un puntaje de 70 o más.", data: { campo: "puntaje", mínimo: 70 } },
      { name: "Avisar a ventas", app: "Slack", icon: "slack", color: "aqua", description: "Envía un resumen del contacto al canal de ventas.", data: { canal: "#ventas" } },
      { name: "Guardar registro", app: "Google Sheets", icon: "sheet", color: "green", description: "Agrega el contacto a la hoja de seguimiento.", data: { hoja: "Seguimiento" } },
    ],
  },
  support: {
    title: "Clasificación de solicitudes",
    input: { asunto: "Consulta sobre facturación", prioridad: "normal" },
    condition: input => input.prioridad === "urgente",
    nodes: [
      { name: "Nueva solicitud", app: "Gmail", icon: "gmail", description: "Lee un correo entrante en el buzón de soporte.", data: { etiqueta: "Soporte" } },
      { name: "Leer prioridad", app: "Función", icon: "code", color: "violet", description: "Recupera la prioridad incluida en la solicitud.", data: { campo: "prioridad" } },
      { name: "¿Urgente?", app: "Condición", icon: "branch", color: "amber", description: "Deriva las solicitudes urgentes al canal de guardia.", data: { campo: "prioridad", valor: "urgente" } },
      { name: "Avisar a guardia", app: "Slack", icon: "slack", color: "aqua", description: "Publica la solicitud en el canal de guardia.", data: { canal: "#guardia" } },
      { name: "Crear solicitud", app: "Notion", icon: "notion", color: "green", description: "Registra la solicitud en la bandeja del equipo.", data: { base: "Solicitudes" } },
    ],
  },
  reports: {
    title: "Reporte semanal",
    input: { tareas_completadas: 12, tareas_pendientes: 4 },
    nodes: [
      { name: "Cada lunes", app: "Programador", icon: "clock", description: "Inicia el flujo los lunes a primera hora.", data: { día: "lunes", hora: "09:00" } },
      { name: "Preparar resumen", app: "Google Sheets", icon: "sheet", color: "green", description: "Lee los totales semanales de la hoja de seguimiento.", data: { hoja: "Tareas", rango: "C2:D2" } },
      { name: "Enviar reporte", app: "Gmail", icon: "gmail", description: "Prepara un correo con los totales de la semana.", data: { asunto: "Reporte semanal", destinatario: "Equipo de operaciones" } },
    ],
  },
};

const editor = document.querySelector("#demo");
const board = document.querySelector(".board");
const nodeList = document.querySelector("#flow-nodes");
const connections = document.querySelector(".connections");
const runButton = document.querySelector("#run-flow");
const status = document.querySelector("#flow-status");
const dialog = document.querySelector("#node-dialog");
const dialogData = document.querySelector("#dialog-data");
const mobile = matchMedia("(max-width: 680px)");
let flow = flows.leads;
let runVersion = 0;

function setStatus(message, running = false) {
  status.lastElementChild.textContent = message;
  status.dataset.running = running;
}

function showDetails(kicker, title, description, data) {
  document.querySelector("#dialog-kicker").textContent = kicker;
  document.querySelector("#dialog-title").textContent = title;
  document.querySelector("#dialog-description").textContent = description;
  dialogData.hidden = !data;
  dialogData.textContent = data ? JSON.stringify(data, null, 2) : "";
  dialog.showModal();
}

function showNode(node, button, index) {
  const data = { configuración: node.data };
  if (index === 0) data["entrada de ejemplo"] = flow.input;
  if (button.dataset.state === "success") {
    data.resultado = index === 2 && flow.condition ? { condición_cumplida: flow.condition(flow.input) } : "Paso simulado correctamente";
  }
  if (button.dataset.state === "skipped") data.resultado = "Ruta omitida por la condición";
  showDetails(node.app, node.name, node.description, data);
}

function renderFlow() {
  const branched = Boolean(flow.condition);
  const desktopPositions = branched
    ? [[14, 50], [36, 50], [58, 50], [85, 27], [85, 73]]
    : [[19, 50], [50, 50], [81, 50]];
  const mobilePositions = branched
    ? [[50, 13], [50, 32], [50, 51], [25, 77], [75, 77]]
    : [[50, 18], [50, 46], [50, 74]];
  document.querySelector("#flow-title").textContent = flow.title;
  document.querySelector("#step-count").textContent = flow.nodes.length + " nodos";

  nodeList.replaceChildren(...flow.nodes.map((node, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "node " + (node.color ?? "");
    button.dataset.output = branched ? index > 2 : index === 2;
    const [x, y] = desktopPositions[index];
    const [mobileX, mobileY] = mobilePositions[index];
    button.style.setProperty("--x", x + "%");
    button.style.setProperty("--y", y + "%");
    button.style.setProperty("--mobile-x", mobileX + "%");
    button.style.setProperty("--mobile-y", mobileY + "%");

    const icon = document.createElement("span");
    icon.className = "node-icon";
    icon.dataset.icon = node.icon;
    icon.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    const name = document.createElement("span");
    name.className = "node-name";
    name.textContent = node.name;
    const app = document.createElement("small");
    app.textContent = node.app;
    text.append(name, app);
    button.append(icon, text);
    button.addEventListener("click", () => showNode(node, button, index));
    return button;
  }));
  nodeList.querySelectorAll("[data-icon]").forEach(drawIcon);
  drawConnections();
}

function drawConnections() {
  const bounds = board.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  connections.width = Math.round(bounds.width * dpr);
  connections.height = Math.round(bounds.height * dpr);
  const ctx = connections.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.lineWidth = 1.5;
  const edgeColors = {
    active: getComputedStyle(editor).getPropertyValue("--editor-accent").trim(),
    success: "#83ad94",
    skipped: "#573d4b",
  };

  const nodes = [...nodeList.children];
  const edges = [[0, 1], [1, 2]];
  if (flow.condition) edges.push([2, 3], [2, 4]);

  for (const [source, destination] of edges) {
    const from = nodes[source].getBoundingClientRect();
    const to = nodes[destination].getBoundingClientRect();
    const vertical = mobile.matches;
    const startX = (vertical ? from.left + from.width / 2 : from.right) - bounds.left;
    const startY = (vertical ? from.bottom : from.top + from.height / 2) - bounds.top;
    const endX = (vertical ? to.left + to.width / 2 : to.left) - bounds.left;
    const endY = (vertical ? to.top : to.top + to.height / 2) - bounds.top;
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    ctx.strokeStyle = edgeColors[nodes[destination].dataset.state] ?? "#a28293";

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    if (vertical) {
      ctx.bezierCurveTo(startX, midY, endX, midY, endX, endY);
    } else {
      ctx.bezierCurveTo(midX, startY, midX, endY, endX, endY);
    }
    ctx.stroke();

    if (source === 2) {
      const label = document.querySelector(destination === 3 ? ".branch-yes" : ".branch-no");
      label.style.left = (vertical ? midX - 12 : endX - 36) + "px";
      label.style.top = (vertical ? midY - 12 : endY - 20) + "px";
    }
  }

  for (const label of board.querySelectorAll(".branch-label")) label.hidden = !flow.condition;
}

function resetFlow() {
  runVersion++;
  runButton.disabled = false;
  for (const node of nodeList.children) delete node.dataset.state;
  setStatus("Listo para ejecutar");
  drawConnections();
}

async function runFlow() {
  resetFlow();
  const thisRun = runVersion;
  const nodes = [...nodeList.children];
  const steps = [0, 1, 2];
  if (flow.condition) {
    const passed = flow.condition(flow.input);
    steps.push(passed ? 3 : 4);
    nodes[passed ? 4 : 3].dataset.state = "skipped";
  }

  runButton.disabled = true;
  const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 80 : 450;
  for (const step of steps) {
    const node = nodes[step];
    setStatus("Ejecutando · " + flow.nodes[step].name, true);
    node.dataset.state = "active";
    drawConnections();
    await new Promise(resolve => setTimeout(resolve, delay));
    if (thisRun !== runVersion) return;
    node.dataset.state = "success";
  }

  setStatus("Completado · " + steps.length + " pasos");
  runButton.disabled = false;
  drawConnections();
}

document.querySelectorAll("[data-icon]").forEach(drawIcon);
renderFlow();
new ResizeObserver(drawConnections).observe(board);
runButton.addEventListener("click", runFlow);
document.querySelector("#reset-flow").addEventListener("click", resetFlow);
document.querySelector("#flow-help").addEventListener("click", () => {
  showDetails(
    "DEMO INTERACTIVA",
    "Explora un flujo",
    "Selecciona un nodo para revisar sus datos. Ejecuta el flujo para seguir los pasos en el lienzo. La demo simula las acciones con datos de ejemplo."
  );
});

for (const button of document.querySelectorAll("[data-template]")) {
  button.addEventListener("click", () => {
    resetFlow();
    flow = flows[button.dataset.template];
    renderFlow();
    editor.scrollIntoView({ block: "start" });
    runButton.focus({ preventScroll: true });
  });
}
