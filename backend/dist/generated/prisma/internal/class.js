import * as runtime from "@prisma/client/runtime/client";
const config = {
    "previewFeatures": [],
    "clientVersion": "7.10.0",
    "engineVersion": "0edf323efd1d98336f3f0a68684b56f689b900d3",
    "activeProvider": "postgresql",
    "inlineSchema": "// @spec-anchor: arquitectura/backend-api-eleccion\n//\n// Esquema de Prisma del Backend API. Se conecta exclusivamente al esquema\n// \"backend\" de PostgreSQL (ver DATABASE_URL en .env, parámetro ?schema=backend)\n// y nunca referencia tablas del esquema \"strapi\" del CMS directamente — la\n// única comunicación entre servicios es HTTP/REST (ver criterios de aceptación\n// del spec).\n//\n// Los modelos de negocio (reservas, pagos, etc.) se agregan incrementalmente\n// a medida que se implementan los specs funcionales correspondientes\n// (02-funcionales/motor-reservas, 04-pagos-y-reservas/*) — este archivo, por\n// ahora, solo deja lista la conexión.\n\ngenerator client {\n  provider = \"prisma-client\"\n  output   = \"../src/generated/prisma\"\n}\n\ndatasource db {\n  provider = \"postgresql\"\n}\n",
    "runtimeDataModel": {
        "models": {},
        "enums": {},
        "types": {}
    },
    "parameterizationSchema": {
        "strings": [],
        "graph": ""
    }
};
config.runtimeDataModel = JSON.parse("{\"models\":{},\"enums\":{},\"types\":{}}");
config.parameterizationSchema = {
    strings: JSON.parse("[]"),
    graph: "AAAA"
};
async function decodeBase64AsWasm(wasmBase64) {
    const { Buffer } = await import('node:buffer');
    const wasmArray = Buffer.from(wasmBase64, 'base64');
    return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
    getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
    getQueryCompilerWasmModule: async () => {
        const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
        return await decodeBase64AsWasm(wasm);
    },
    importName: "./query_compiler_fast_bg.js"
};
export function getPrismaClientClass() {
    return runtime.getPrismaClient(config);
}
//# sourceMappingURL=class.js.map