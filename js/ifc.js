// Visualizador IFC (That Open Company / web-ifc). Só é importado quando o visitante o usa.
import * as OBC from "@thatopen/components";

const container = document.getElementById("ifc-viewer-container");
const EXEMPLO = "https://thatopen.github.io/engine_components/resources/ifc/school_str.ifc";
const WORKER = "https://unpkg.com/@thatopen/fragments@3.4.6/dist/Worker/worker.mjs";
let ifcLoader;

async function iniciar() {
    const components = new OBC.Components();
    const world = components.get(OBC.Worlds).create();

    world.scene = new OBC.SimpleScene(components);
    world.scene.setup();
    world.scene.three.background = null;

    world.renderer = new OBC.SimpleRenderer(components, container);
    world.camera = new OBC.OrthoPerspectiveCamera(components);
    await world.camera.controls.setLookAt(78, 20, -2.2, 26, -4, 25);

    components.init();
    components.get(OBC.Grids).create(world);

    ifcLoader = components.get(OBC.IfcLoader);
    await ifcLoader.setup({
        autoSetWasm: false,
        wasm: { path: "https://unpkg.com/web-ifc@0.0.77/", absolute: true },
    });

    // getWorker() da versão 3.4.6 busca "dist/worker/", mas o pacote publica "dist/Worker/".
    const worker = await fetch(WORKER);
    if (!worker.ok) throw new Error(`Worker: HTTP ${worker.status}`);
    const workerUrl = URL.createObjectURL(new Blob([await worker.blob()], { type: "text/javascript" }));
    const fragments = components.get(OBC.FragmentsManager);
    fragments.init(workerUrl);

    world.camera.controls.addEventListener("update", () => fragments.core.update());

    fragments.list.onItemSet.add(({ value: model }) => {
        model.useCamera(world.camera.three);
        world.scene.three.add(model.object);
        fragments.core.update(true);
    });

    fragments.core.models.materials.list.onItemSet.add(({ value: material }) => {
        if (!("isLodMaterial" in material && material.isLodMaterial)) {
            material.polygonOffset = true;
            material.polygonOffsetUnits = 1;
            material.polygonOffsetFactor = Math.random();
        }
    });
}

const pronto = iniciar();

async function abrir(buffer, nome, avisar) {
    await pronto;
    await ifcLoader.load(new Uint8Array(buffer), false, nome, {
        processData: {
            progressCallback: (p) => avisar(`Convertendo: ${Math.round(p * 100)}%`),
        },
    });
    avisar(`Modelo "${nome}" carregado. Arraste para girar.`);
}

export async function abrirArquivo(arquivo, avisar) {
    avisar("Abrindo arquivo...");
    await abrir(await arquivo.arrayBuffer(), arquivo.name.replace(/\.ifc$/i, ""), avisar);
}

export async function abrirExemplo(avisar) {
    avisar("Baixando modelo de exemplo...");
    const resposta = await fetch(EXEMPLO);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    await abrir(await resposta.arrayBuffer(), "exemplo", avisar);
}
